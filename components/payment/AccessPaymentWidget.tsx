'use client';

import { useState } from 'react';
import * as PortOne from '@portone/browser-sdk/v2';
import { PortOnePaymentResponse } from '@/lib/types/payment';

interface AccessPaymentWidgetProps {
    logId: string;
    logTitle: string;
    amount: number;
    onSuccess?: () => void;
}

export default function AccessPaymentWidget({
    logId,
    logTitle,
    amount,
    onSuccess,
}: AccessPaymentWidgetProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePayment = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Get environment variables
            const storeId = process.env.NEXT_PUBLIC_PORTONE_STORE_ID;
            const channelKey = process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY;

            if (!storeId || !channelKey) {
                throw new Error('결제 설정이 올바르지 않습니다.');
            }

            // Generate unique payment ID
            const paymentId = `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

            // Request payment through PortOne with TossPayments showing all options
            const response = await PortOne.requestPayment({
                storeId,
                channelKey,
                paymentId,
                orderName: logTitle,
                totalAmount: amount,
                currency: 'CURRENCY_KRW',
                payMethod: 'EASY_PAY',
                customData: {
                    logId: logId,
                },
            });

            // Check if response exists and has error
            if (!response || response.code !== undefined) {
                const errorMsg = response?.message || '결제에 실패했습니다.';
                setError(errorMsg);
                setIsLoading(false);
                return;
            }

            // Redirect to success page - webhook will handle payment confirmation
            window.location.href = `/payment/success?paymentId=${response.paymentId}&logId=${logId}`;
        } catch (err: any) {
            console.error('Payment request failed:', err);
            const errorMsg = err.message || '결제 요청 중 오류가 발생했습니다.';
            setError(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative border border-grid-line p-10 md:p-12 max-w-lg w-full text-center space-y-8 backdrop-blur-sm">
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

            <div>
                <h3 className="text-sm font-mono text-foreground/40 uppercase tracking-widest mb-3">
                    Access Fee
                </h3>
                <div className="text-6xl font-bold text-white tracking-tighter">
                    ₩{amount.toLocaleString()}
                </div>
            </div>

            {error && (
                <div className="rounded border border-red-500/20 bg-red-500/10 p-4">
                    <p className="text-sm text-red-300 font-mono">{error}</p>
                </div>
            )}

            <p className="text-sm text-foreground/60 font-mono leading-relaxed">
                결제 후 접근은 즉시 제공됩니다.
                <br />
                카카오페이, 네이버페이 등 간편결제를 사용할 수 있습니다.
            </p>

            <button
                onClick={handlePayment}
                disabled={isLoading}
                className="block w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent/10 hover:bg-accent/20 border border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <span className="font-mono uppercase tracking-widest text-sm font-bold">
                    {isLoading ? '접근 요청 처리 중...' : '접근 요청 진행'}
                </span>
                {!isLoading && <span className="group-hover:translate-x-1 transition-transform">→</span>}
            </button>

            <div className="text-[10px] font-mono text-foreground/20 pt-4 border-t border-grid-line/50">
                NO_REFUNDS_AFTER_DECRYPTION
            </div>
        </div>
    );
}
