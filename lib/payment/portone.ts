import { PortOnePayment } from '@/lib/types/payment';

/**
 * Generate a unique payment ID for PortOne
 * Format: payment-{uuid}
 */
export function generatePaymentId(): string {
    // Use crypto.randomUUID() if available, otherwise fallback
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return `payment-${crypto.randomUUID()}`;
    }
    // Fallback for server-side
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `payment-${timestamp}-${random}`;
}

/**
 * Fetch payment details from PortOne API
 * @param paymentId - PortOne payment ID
 * @param apiSecret - PortOne API secret
 * @returns Payment details from PortOne API
 */
export async function getPortOnePayment(
    paymentId: string,
    apiSecret: string
): Promise<PortOnePayment> {
    const response = await fetch(
        `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `PortOne ${apiSecret}`,
                'Content-Type': 'application/json',
            },
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `PortOne API error: ${response.status}`);
    }

    const data = await response.json();
    return data as PortOnePayment;
}

/**
 * Format amount for display (add comma separators)
 */
export function formatAmount(amount: number): string {
    return amount.toLocaleString('ko-KR');
}

/**
 * Format payment method for display
 */
export function formatPaymentMethod(method: string): string {
    const methodMap: Record<string, string> = {
        'CARD': '신용/체크카드',
        'VIRTUAL_ACCOUNT': '가상계좌',
        'TRANSFER': '계좌이체',
        'MOBILE_PHONE': '휴대폰',
        'GIFT_CERTIFICATE': '상품권',
        'EASY_PAY': '간편결제',
    };

    return methodMap[method] || method;
}

/**
 * Calculate access expiration date (default: 1 year from now)
 */
export function calculateAccessExpiration(durationDays: number = 365): Date {
    const expiration = new Date();
    expiration.setDate(expiration.getDate() + durationDays);
    return expiration;
}

/**
 * Validate PortOne payment amount matches expected amount
 */
export function validatePaymentAmount(
    payment: PortOnePayment,
    expectedAmount: number
): boolean {
    return payment.amount.total === expectedAmount;
}

/**
 * Verify PortOne webhook signature
 * @param payload - Raw webhook payload (string)
 * @param signature - Signature from portone-signature header
 * @param secret - Webhook secret from PortOne dashboard
 * @returns true if signature is valid
 */
export function verifyWebhookSignature(
    payload: string,
    signature: string,
    secret: string
): boolean {
    try {
        // PortOne uses HMAC-SHA256 for webhook signatures
        const crypto = require('crypto');
        const hmac = crypto.createHmac('sha256', secret);
        hmac.update(payload);
        const expectedSignature = hmac.digest('hex');

        // Compare signatures (constant-time comparison to prevent timing attacks)
        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(expectedSignature)
        );
    } catch (error) {
        console.error('Webhook signature verification error:', error);
        return false;
    }
}
