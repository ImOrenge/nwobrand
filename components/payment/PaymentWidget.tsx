'use client';

import { useState } from 'react';
import * as PortOne from '@portone/browser-sdk/v2';
import { PortOnePaymentResponse } from '@/lib/types/payment';

interface PaymentWidgetProps {
    storeId: string;
    channelKey: string;
    paymentId: string;
    amount: number;
    orderName: string;
    customerEmail: string;
    customerName?: string;
    onPaymentSuccess?: (response: PortOnePaymentResponse) => void;
    onPaymentFail?: (error: { code?: string; message?: string }) => void;
}

export default function PaymentWidget({
    storeId,
    channelKey,
    paymentId,
    amount,
    orderName,
    customerEmail,
    customerName,
    onPaymentSuccess,
    onPaymentFail,
}: PaymentWidgetProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePayment = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await PortOne.requestPayment({
                storeId,
                channelKey,
                paymentId,
                orderName,
                totalAmount: amount,
                currency: 'CURRENCY_KRW',
                payMethod: 'CARD',
                customer: {
                    customerId: customerEmail,
                    fullName: customerName,
                    email: customerEmail,
                },
            });

            // Check if response exists and has error
            if (!response || response.code !== undefined) {
                const errorMsg = response?.message || '결제에 실패했습니다.';
                setError(errorMsg);
                if (response) {
                    onPaymentFail?.(response);
                }
                setIsLoading(false);
                return;
            }

            // Payment successful
            onPaymentSuccess?.(response);
        } catch (err: any) {
            console.error('Payment request failed:', err);
            const errorMsg = err.message || '결제 요청 중 오류가 발생했습니다.';
            setError(errorMsg);
            onPaymentFail?.({ message: errorMsg });
        } finally {
            setIsLoading(false);
        }
    };

    if (error) {
        return (
            <div className="space-y-6">
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6">
                    <h3 className="text-lg font-semibold text-red-400 mb-2">결제 오류</h3>
                    <p className="text-red-300">{error}</p>
                </div>
                <button
                    onClick={() => {
                        setError(null);
                        handlePayment();
                    }}
                    className="w-full rounded-lg bg-cyan-500/20 px-6 py-4 text-lg font-semibold text-cyan-400 border border-cyan-500/30 transition-all hover:bg-cyan-500/30"
                >
                    다시 시도
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Payment Info */}
            <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-4">결제 정보</h3>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400">결제 수단</span>
                        <span className="text-white">신용/체크카드</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">주문명</span>
                        <span className="text-white">{orderName}</span>
                    </div>
                    <div className="border-t border-cyan-500/20 pt-3 mt-3">
                        <div className="flex justify-between text-lg">
                            <span className="text-cyan-400 font-semibold">결제 금액</span>
                            <span className="text-cyan-400 font-bold">{amount.toLocaleString('ko-KR')}원</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Button */}
            <button
                onClick={handlePayment}
                disabled={isLoading}
                className="w-full rounded-lg bg-cyan-500 px-6 py-4 text-lg font-semibold text-black transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-cyan-500"
            >
                {isLoading ? '결제 진행 중...' : '결제하기'}
            </button>

            {/* Notice */}
            <div className="text-xs text-gray-500 space-y-1">
                <p>• PortOne 안전결제 시스템을 사용합니다.</p>
                <p>• 결제 정보는 암호화되어 안전하게 처리됩니다.</p>
            </div>
        </div>
    );
}
