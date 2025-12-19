import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { generatePaymentId } from '@/lib/payment/portone';
import { CreatePaymentSessionRequest, CreatePaymentSessionResponse } from '@/lib/types/payment';

export async function POST(request: NextRequest) {
    try {
        const body: CreatePaymentSessionRequest = await request.json();
        const { logId, customerEmail, customerName } = body;

        if (!logId || !customerEmail) {
            return NextResponse.json(
                { error: 'logId and customerEmail are required' },
                { status: 400 }
            );
        }

        const supabase = await createAdminClient();

        // Fetch log details to get price and validate it exists
        const { data: log, error: logError } = await supabase
            .from('logs')
            .select('id, title, price_krw, status')
            .eq('id', logId)
            .single();

        if (logError || !log) {
            return NextResponse.json(
                { error: 'Log not found' },
                { status: 404 }
            );
        }

        if (log.status !== 'published') {
            return NextResponse.json(
                { error: 'Log is not available for purchase' },
                { status: 400 }
            );
        }

        // Check if user already has access to this log
        const { data: existingPayment } = await supabase
            .from('payments')
            .select('id, access_expires_at')
            .eq('log_id', logId)
            .eq('customer_email', customerEmail)
            .eq('status', 'DONE')
            .single();

        if (existingPayment) {
            const expiresAt = existingPayment.access_expires_at
                ? new Date(existingPayment.access_expires_at)
                : null;

            if (!expiresAt || expiresAt > new Date()) {
                return NextResponse.json(
                    { error: 'You already have access to this log' },
                    { status: 400 }
                );
            }
        }

        // Generate unique order ID (using payment ID format for consistency)
        const orderId = generatePaymentId();

        // Create payment session
        const { data: session, error: sessionError } = await supabase
            .from('payment_sessions')
            .insert({
                order_id: orderId,
                log_id: logId,
                customer_email: customerEmail,
                customer_name: customerName,
                amount: log.price_krw,
                status: 'pending',
            })
            .select()
            .single();

        if (sessionError) {
            console.error('Failed to create payment session:', sessionError);
            console.error('Session data:', { orderId, logId, customerEmail, amount: log.price_krw });
            return NextResponse.json(
                { error: `Failed to create payment session: ${sessionError.message}` },
                { status: 500 }
            );
        }

        const response: CreatePaymentSessionResponse = {
            sessionId: session.id,
            orderId: orderId,
            amount: log.price_krw,
            logTitle: log.title,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error creating payment session:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
