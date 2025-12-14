import { TossPaymentConfirmRequest, TossPaymentResponse } from '@/lib/types/payment';

/**
 * Generate a unique order ID for Toss Payments
 * Format: ORDER_{timestamp}_{random}
 */
export function generateOrderId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `ORDER_${timestamp}_${random}`;
}

/**
 * Encode the Toss Payments secret key for Basic authentication
 * @param secretKey - Toss Payments secret key
 * @returns Base64 encoded string for Authorization header
 */
export function encodeSecretKey(secretKey: string): string {
    return Buffer.from(`${secretKey}:`).toString('base64');
}

/**
 * Call Toss Payments API to confirm a payment
 * @param request - Payment confirmation request
 * @param secretKey - Toss Payments secret key
 * @returns Payment response from Toss Payments
 */
export async function confirmTossPayment(
    request: TossPaymentConfirmRequest,
    secretKey: string
): Promise<TossPaymentResponse> {
    const encodedKey = encodeSecretKey(secretKey);

    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${encodedKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Payment confirmation failed');
    }

    return data as TossPaymentResponse;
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
        '카드': '신용/체크카드',
        '가상계좌': '가상계좌',
        '간편결제': '간편결제',
        '휴대폰': '휴대폰',
        '계좌이체': '계좌이체',
        '문화상품권': '문화상품권',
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
