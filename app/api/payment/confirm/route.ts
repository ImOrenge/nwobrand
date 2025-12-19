import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getPortOnePayment, calculateAccessExpiration, validatePaymentAmount } from '@/lib/payment/portone';
import { ConfirmPaymentResponse } from '@/lib/types/payment';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { paymentId, orderId } = body;

        if (!paymentId || !orderId) {
            return NextResponse.json(
                { error: 'paymentId and orderId are required' },
                { status: 400 }
            );
        }

        const supabase = await createAdminClient();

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

        // Get PortOne API secret from environment
        const apiSecret = process.env.PORTONE_API_SECRET;
        if (!apiSecret) {
            console.error('PORTONE_API_SECRET not configured');
            return NextResponse.json(
                { error: 'Payment system not configured' },
                { status: 500 }
            );
        }

        // Get payment details from PortOne API
        let portonePayment;
        try {
            portonePayment = await getPortOnePayment(paymentId, apiSecret);
        } catch (error: any) {
            console.error('PortOne API error:', error);

            // Update session status to failed
            await supabase
                .from('payment_sessions')
                .update({ status: 'failed' })
                .eq('id', session.id);

            return NextResponse.json(
                { error: error.message || 'Failed to verify payment' },
                { status: 400 }
            );
        }

        // Validate payment amount
        if (!validatePaymentAmount(portonePayment, session.amount)) {
            console.error('Payment amount mismatch - possible fraud attempt');
            return NextResponse.json(
                { error: 'Amount mismatch - possible fraud attempt' },
                { status: 400 }
            );
        }

        // Check payment status
        if (portonePayment.status !== 'PAID' && portonePayment.status !== 'VIRTUAL_ACCOUNT_ISSUED') {
            return NextResponse.json(
                { error: `Payment not completed. Status: ${portonePayment.status}` },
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
                payment_key: portonePayment.id, // Use PortOne payment ID as key
                order_id: orderId,
                order_name: portonePayment.orderName,
                method: portonePayment.method.type,
                total_amount: portonePayment.amount.total,
                status: portonePayment.status === 'PAID' ? 'DONE' : 'WAITING_FOR_DEPOSIT',
                customer_email: session.customer_email,
                customer_name: session.customer_name,
                access_granted_at: portonePayment.status === 'PAID' ? new Date().toISOString() : null,
                access_expires_at: portonePayment.status === 'PAID' ? accessExpiration.toISOString() : null,
                toss_response: null, // Not using Toss Payments anymore
                portone_response: portonePayment, // Store PortOne response
                requested_at: portonePayment.requestedAt,
                approved_at: portonePayment.paidAt || null,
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
