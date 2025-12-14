'use client';

import { useEffect, useRef, useState } from 'react';
import { loadTossPayments, TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk';

interface PaymentWidgetProps {
    clientKey: string;
    customerKey: string;
    amount: number;
    orderId: string;
    orderName: string;
    customerEmail: string;
    customerName?: string;
    onPaymentSuccess?: () => void;
    onPaymentFail?: () => void;
}

export default function PaymentWidget({
    clientKey,
    customerKey,
    amount,
    orderId,
    orderName,
    customerEmail,
    customerName,
    onPaymentSuccess,
    onPaymentFail,
}: PaymentWidgetProps) {
    const widgetRef = useRef<TossPaymentsWidgets | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function initializeWidget() {
            try {
                const tossPayments = await loadTossPayments(clientKey);

                const widgets = tossPayments.widgets({
                    customerKey,
                });

                await widgets.setAmount({
                    currency: 'KRW',
                    value: amount,
                });

                await widgets.renderPaymentMethods({
                    selector: '#payment-widget',
                    variantKey: 'DEFAULT',
                });

                await widgets.renderAgreement({
                    selector: '#agreement',
                    variantKey: 'AGREEMENT',
                });

                widgetRef.current = widgets;
                setIsInitialized(true);
            } catch (err: any) {
                console.error('Failed to initialize payment widget:', err);
                setError(err.message || 'Failed to load payment widget');
            }
        }

        if (clientKey && customerKey) {
            initializeWidget();
        }
    }, [clientKey, customerKey, amount]);

    const handlePayment = async () => {
        const widget = widgetRef.current;
        if (!widget) {
            setError('Payment widget not initialized');
            return;
        }

        try {
            await widget.requestPayment({
                orderId,
                orderName,
                customerEmail,
                customerName,
                successUrl: `${window.location.origin}/payment/success`,
                failUrl: `${window.location.origin}/payment/fail`,
            });
        } catch (err: any) {
            console.error('Payment request failed:', err);
            setError(err.message || 'Payment request failed');
            onPaymentFail?.();
        }
    };

    if (error) {
        return (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6">
                <p className="text-red-400">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div id="payment-widget" className="min-h-[300px]" />
            <div id="agreement" className="min-h-[100px]" />

            <button
                onClick={handlePayment}
                disabled={!isInitialized}
                className="w-full rounded-lg bg-cyan-500 px-6 py-4 text-lg font-semibold text-black transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {isInitialized ? '결제하기' : '로딩 중...'}
            </button>
        </div>
    );
}
