import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyWebhookSignature, getPortOnePayment, calculateAccessExpiration } from '@/lib/payment/portone';

/**
 * PortOne Webhook Handler
 * Receives payment completion notifications from PortOne
 * 
 * Webhook URL: https://your-domain.com/api/payment/webhook
 */
export async function POST(request: NextRequest) {
    try {
        // Get webhook signature from headers
        const signature = request.headers.get('portone-signature');
        if (!signature) {
            console.error('Missing webhook signature');
            return NextResponse.json(
                { error: 'Missing signature' },
                { status: 401 }
            );
        }

        // Get webhook secret from environment
        const webhookSecret = process.env.PORTONE_WEBHOOK_SECRET;
        if (!webhookSecret) {
            console.error('PORTONE_WEBHOOK_SECRET not configured');
            return NextResponse.json(
                { error: 'Webhook not configured' },
                { status: 500 }
            );
        }

        // Get raw body for signature verification
        const rawBody = await request.text();

        // Verify webhook signature
        const isValid = verifyWebhookSignature(rawBody, signature, webhookSecret);
        if (!isValid) {
            console.error('Invalid webhook signature');
            return NextResponse.json(
                { error: 'Invalid signature' },
                { status: 403 }
            );
        }

        // Parse webhook payload
        const payload = JSON.parse(rawBody);
        console.log('Webhook received:', payload.type);

        // Only process payment completion events
        if (payload.type !== 'Transaction.Paid') {
            console.log('Ignoring non-payment event:', payload.type);
            return NextResponse.json({ success: true });
        }

        const paymentId = payload.data.paymentId;
        if (!paymentId) {
            console.error('Missing paymentId in webhook payload');
            return NextResponse.json(
                { error: 'Missing paymentId' },
                { status: 400 }
            );
        }

        const supabase = await createAdminClient();

        // Check if payment already processed (idempotency)
        const { data: existingPayment } = await supabase
            .from('payments')
            .select('id')
            .eq('payment_key', paymentId)
            .single();

        if (existingPayment) {
            console.log('Payment already processed:', paymentId);
            return NextResponse.json({ success: true });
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

        // Fetch payment details from PortOne API
        let portonePayment;
        try {
            portonePayment = await getPortOnePayment(paymentId, apiSecret);
        } catch (error: any) {
            console.error('Failed to get payment from PortOne:', error);
            return NextResponse.json(
                { error: 'Failed to verify payment' },
                { status: 400 }
            );
        }

        // Verify payment status
        if (portonePayment.status !== 'PAID') {
            console.error('Payment not completed:', portonePayment.status);
            return NextResponse.json(
                { error: 'Payment not completed' },
                { status: 400 }
            );
        }

        // Extract logId from payment customData or orderName
        const logId = portonePayment.customData?.logId;
        if (!logId) {
            console.error('Missing logId in payment data');
            return NextResponse.json(
                { error: 'Missing log reference' },
                { status: 400 }
            );
        }

        // Get log details
        const { data: log, error: logError } = await supabase
            .from('logs')
            .select('id, slug, price_krw')
            .eq('id', logId)
            .single();

        if (logError || !log) {
            console.error('Log not found:', logId);
            return NextResponse.json(
                { error: 'Log not found' },
                { status: 404 }
            );
        }

        // Validate payment amount
        if (portonePayment.amount.total !== log.price_krw) {
            console.error('Payment amount mismatch - possible fraud');
            return NextResponse.json(
                { error: 'Amount mismatch' },
                { status: 400 }
            );
        }

        // Calculate access expiration (1 year)
        const accessExpiration = calculateAccessExpiration(365);

        // Create payment record
        const { data: payment, error: paymentError } = await supabase
            .from('payments')
            .insert({
                log_id: logId,
                payment_key: paymentId,
                order_id: portonePayment.id,
                order_name: portonePayment.orderName,
                method: portonePayment.method.type,
                total_amount: portonePayment.amount.total,
                status: 'DONE',
                customer_email: portonePayment.customer?.email || null,
                customer_name: portonePayment.customer?.name || null,
                access_granted_at: new Date().toISOString(),
                access_expires_at: accessExpiration.toISOString(),
                portone_response: portonePayment,
                requested_at: portonePayment.requestedAt,
                approved_at: portonePayment.paidAt,
            })
            .select()
            .single();

        if (paymentError) {
            console.error('Failed to create payment record:', paymentError);
            return NextResponse.json(
                { error: 'Failed to save payment' },
                { status: 500 }
            );
        }

        console.log('Payment processed successfully:', {
            paymentId,
            logId,
            amount: portonePayment.amount.total,
        });

        return NextResponse.json({ success: true, paymentId: payment.id });
    } catch (error) {
        console.error('Webhook processing error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
