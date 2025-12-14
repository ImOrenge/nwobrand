import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { confirmTossPayment, calculateAccessExpiration } from '@/lib/payment/toss-payments';
import { ConfirmPaymentRequest, ConfirmPaymentResponse } from '@/lib/types/payment';

export async function POST(request: NextRequest) {
    try {
        const body: ConfirmPaymentRequest = await request.json();
        const { paymentKey, orderId, amount } = body;

        if (!paymentKey || !orderId || !amount) {
            return NextResponse.json(
                { error: 'paymentKey, orderId, and amount are required' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Find the payment session
        const { data: session, error: sessionError } = await supabase
            .from('payment_sessions')
            .select('*')
            .eq('order_id', orderId)
            .single();

        if (sessionError || !session) {
            return NextResponse.json(
                { error: 'Payment session not found' },
                { status: 404 }
            );
        }

        // Validate amount matches expected price
        if (session.amount !== amount) {
            return NextResponse.json(
                { error: 'Amount mismatch - possible fraud attempt' },
                { status: 400 }
            );
        }

        // Check if payment already confirmed
        const { data: existingPayment } = await supabase
            .from('payments')
            .select('id')
            .eq('order_id', orderId)
            .single();

        if (existingPayment) {
            return NextResponse.json(
                { error: 'Payment already confirmed' },
                { status: 400 }
            );
        }

        // Get Toss Payments secret key from environment
        const secretKey = process.env.TOSS_SECRET_KEY;
        if (!secretKey) {
            console.error('TOSS_SECRET_KEY not configured');
            return NextResponse.json(
                { error: 'Payment system not configured' },
                { status: 500 }
            );
        }

        // Confirm payment with Toss Payments API
        let tossResponse;
        try {
            tossResponse = await confirmTossPayment(
                { paymentKey, orderId, amount },
                secretKey
            );
        } catch (error: any) {
            console.error('Toss Payments confirmation failed:', error);

            // Update session status to failed
            await supabase
                .from('payment_sessions')
                .update({ status: 'failed' })
                .eq('id', session.id);

            return NextResponse.json(
                { error: error.message || 'Payment confirmation failed' },
                { status: 400 }
            );
        }

        // Calculate access expiration (1 year from now)
        const accessExpiration = calculateAccessExpiration(365);

        // Get log access URL
        const { data: log } = await supabase
            .from('logs')
            .select('access_url')
            .eq('id', session.log_id)
            .single();

        // Save payment record
        const { data: payment, error: paymentError } = await supabase
            .from('payments')
            .insert({
                session_id: session.id,
                log_id: session.log_id,
                payment_key: paymentKey,
                order_id: orderId,
                order_name: tossResponse.orderName,
                method: tossResponse.method,
                total_amount: tossResponse.totalAmount,
                status: tossResponse.status,
                customer_email: session.customer_email,
                customer_name: session.customer_name,
                access_granted_at: new Date().toISOString(),
                access_expires_at: accessExpiration.toISOString(),
                toss_response: tossResponse,
                requested_at: tossResponse.requestedAt,
                approved_at: tossResponse.approvedAt,
            })
            .select()
            .single();

        if (paymentError) {
            console.error('Failed to save payment record:', paymentError);
            return NextResponse.json(
                { error: 'Failed to save payment record' },
                { status: 500 }
            );
        }

        // Update session status to completed
        await supabase
            .from('payment_sessions')
            .update({ status: 'completed' })
            .eq('id', session.id);

        const response: ConfirmPaymentResponse = {
            success: true,
            payment,
            accessUrl: log?.access_url,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error confirming payment:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
