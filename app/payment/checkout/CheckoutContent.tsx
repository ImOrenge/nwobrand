'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import PaymentWidget from '@/components/payment/PaymentWidget';
import { formatAmount, generatePaymentId } from '@/lib/payment/portone';
import { CreatePaymentSessionResponse } from '@/lib/types/payment';
import { PortOnePaymentResponse } from '@/lib/types/payment';

export default function CheckoutContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const logId = searchParams.get('logId');
    const customerEmail = searchParams.get('email') || 'guest@example.com'; // TODO: Get from auth

    const [session, setSession] = useState<CreatePaymentSessionResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [paymentId] = useState(() => generatePaymentId());

    useEffect(() => {
        async function createSession() {
            if (!logId) {
                setError('로그 ID가 없습니다.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch('/api/payment/create-session', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        logId,
                        customerEmail,
                        customerName: '게스트', // TODO: Get from auth
                    }),
                });

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || 'Failed to create payment session');
                }

                const data: CreatePaymentSessionResponse = await response.json();
                setSession(data);
            } catch (err: any) {
                console.error('Failed to create session:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        createSession();
    }, [logId, customerEmail]);

    const handlePaymentSuccess = async (response: PortOnePaymentResponse) => {
        // Redirect to success page with payment info
        const params = new URLSearchParams({
            paymentId: response.paymentId || paymentId,
            orderId: session?.orderId || '',
        });
        router.push(`/payment/success?${params.toString()}`);
    };

    const handlePaymentFail = (error: { code?: string; message?: string }) => {
        console.error('Payment failed:', error);
        setError(error.message || '결제에 실패했습니다.');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-cyan-400 animate-pulse">결제 준비 중...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-8">
                    <h2 className="text-xl font-bold text-red-400 mb-2">오류 발생</h2>
                    <p className="text-red-300">{error}</p>
                    <button
                        onClick={() => window.history.back()}
                        className="mt-4 px-6 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                    >
                        돌아가기
                    </button>
                </div>
            </div>
        );
    }

    if (!session) {
        return null;
    }

    const storeId = process.env.NEXT_PUBLIC_PORTONE_STORE_ID || '';
    const channelKey = process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY || '';

    if (!storeId || !channelKey) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-8">
                    <h2 className="text-xl font-bold text-yellow-400 mb-2">설정 필요</h2>
                    <p className="text-yellow-300">
                        PortOne 환경 변수가 설정되지 않았습니다.<br />
                        .env.local 파일에 다음 변수를 추가해주세요:
                    </p>
                    <ul className="mt-4 space-y-1 text-sm text-yellow-200 font-mono">
                        <li>• NEXT_PUBLIC_PORTONE_STORE_ID</li>
                        <li>• NEXT_PUBLIC_PORTONE_CHANNEL_KEY</li>
                    </ul>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-cyan-400 mb-2">결제하기</h1>
                <p className="text-gray-400">비공개 로그 접근 권한을 구매합니다</p>
            </div>

            {/* Order Summary */}
            <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-6 mb-8">
                <h2 className="text-lg font-semibold text-cyan-400 mb-4">주문 정보</h2>
                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-gray-400">상품명</span>
                        <span className="text-white font-medium">{session.logTitle}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">주문번호</span>
                        <span className="text-gray-300 text-sm font-mono">{session.orderId}</span>
                    </div>
                    <div className="border-t border-cyan-500/20 pt-3 mt-3">
                        <div className="flex justify-between text-lg">
                            <span className="text-cyan-400 font-semibold">결제 금액</span>
                            <span className="text-cyan-400 font-bold">{formatAmount(session.amount)}원</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Widget */}
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">결제 수단 선택</h2>
                <PaymentWidget
                    storeId={storeId}
                    channelKey={channelKey}
                    paymentId={paymentId}
                    amount={session.amount}
                    orderName={session.logTitle}
                    customerEmail={customerEmail}
                    customerName="게스트"
                    onPaymentSuccess={handlePaymentSuccess}
                    onPaymentFail={handlePaymentFail}
                />
            </div>

            {/* Info */}
            <div className="mt-8 text-sm text-gray-500 space-y-2">
                <p>• 결제 완료 후 즉시 비공개 로그에 접근할 수 있습니다.</p>
                <p>• 접근 권한은 1년간 유효합니다.</p>
                <p>• 결제 관련 문의는 고객센터로 연락주세요.</p>
            </div>
        </div>
    );
}
