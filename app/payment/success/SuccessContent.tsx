'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatAmount } from '@/lib/payment/portone';
import { createClient } from '@/lib/supabase/client';

export default function SuccessContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const paymentId = searchParams.get('paymentId');
    const logId = searchParams.get('logId');

    const [checking, setChecking] = useState(true);
    const [payment, setPayment] = useState<any>(null);
    const [log, setLog] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        async function checkPayment() {
            if (!paymentId || !logId) {
                setError('결제 정보가 올바르지 않습니다.');
                setChecking(false);
                return;
            }

            try {
                const supabase = createClient();

                // Check if payment has been processed by webhook
                const { data: paymentData, error: paymentError } = await supabase
                    .from('payments')
                    .select('*')
                    .eq('payment_key', paymentId)
                    .eq('log_id', logId)
                    .single();

                if (paymentError && paymentError.code !== 'PGRST116') {
                    throw paymentError;
                }

                if (paymentData && paymentData.status === 'DONE') {
                    // Payment confirmed! Get log info
                    const { data: logData } = await supabase
                        .from('logs')
                        .select('slug, title')
                        .eq('id', logId)
                        .single();

                    setPayment(paymentData);
                    setLog(logData);
                    setChecking(false);

                    // Redirect to archive after 2 seconds
                    if (logData) {
                        setTimeout(() => {
                            router.push(`/archive/${logData.slug}`);
                        }, 2000);
                    }
                } else if (retryCount < 10) {
                    // Webhook not processed yet, retry after 2 seconds
                    setTimeout(() => {
                        setRetryCount(retryCount + 1);
                    }, 2000);
                } else {
                    // Too many retries
                    setError('결제 확인에 시간이 너무 오래 걸립니다. 잠시 후 다시 시도해주세요.');
                    setChecking(false);
                }
            } catch (err: any) {
                console.error('Payment check error:', err);
                setError(err.message || '결제 확인 중 오류가 발생했습니다.');
                setChecking(false);
            }
        }

        checkPayment();
    }, [paymentId, logId, retryCount, router]);

    if (checking) {
        return (
            <div className="max-w-2xl mx-auto text-center">
                <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-12">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-cyan-500/20 mb-4">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent" />
                    </div>
                    <h2 className="text-2xl font-bold text-cyan-400 mb-2">결제 확인 중...</h2>
                    <p className="text-gray-400">잠시만 기다려주세요. ({retryCount}/10)</p>
                </div>
            </div>
        );
    }

    if (error || !payment) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-8 text-center">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 mb-4">
                        <svg className="h-8 w-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-red-400 mb-2">결제 확인 실패</h2>
                    <p className="text-red-300 mb-6">{error || '결제를 확인할 수 없습니다.'}</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                    >
                        홈으로 돌아가기
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            {/* Success Icon */}
            <div className="text-center mb-8">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500/20 mb-4">
                    <svg className="h-10 w-10 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-cyan-400 mb-2">결제가 완료되었습니다</h1>
                <p className="text-gray-400">아카이브로 이동합니다...</p>
            </div>

            {/* Payment Details */}
            <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-6 mb-6">
                <h2 className="text-lg font-semibold text-cyan-400 mb-4">결제 정보</h2>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400">주문번호</span>
                        <span className="text-gray-300 font-mono">{payment.order_id}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">상품명</span>
                        <span className="text-white">{payment.order_name}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">결제수단</span>
                        <span className="text-white">{payment.method || '카드'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">결제금액</span>
                        <span className="text-white font-semibold">{formatAmount(payment.total_amount)}원</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">승인일시</span>
                        <span className="text-gray-300">
                            {payment.approved_at ? new Date(payment.approved_at).toLocaleString('ko-KR') : '-'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Access Info */}
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">접근 정보</h2>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400">접근 권한 부여</span>
                        <span className="text-green-400 font-semibold">✓ 활성화됨</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">유효기간</span>
                        <span className="text-white">
                            {payment.access_expires_at
                                ? new Date(payment.access_expires_at).toLocaleDateString('ko-KR')
                                : '무제한'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Archive Access Button */}
            <button
                onClick={() => router.push('/archive')}
                className="block w-full rounded-lg bg-purple-600 px-6 py-4 text-center text-lg font-semibold text-white transition-all hover:bg-purple-500 mb-4"
            >
                내 아카이브에서 보기 →
            </button>

            {/* Actions */}
            <div className="flex gap-4">
                <button
                    onClick={() => router.push('/logs')}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-800/50 px-6 py-3 text-center font-medium text-gray-300 transition-all hover:bg-gray-800"
                >
                    로그 목록으로
                </button>
                <button
                    onClick={() => router.push('/')}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-800/50 px-6 py-3 text-center font-medium text-gray-300 transition-all hover:bg-gray-800"
                >
                    홈으로
                </button>
            </div>

            {/* Info Notice */}
            <div className="mt-8 rounded border border-gray-800 bg-gray-900/30 p-4 text-sm text-gray-500">
                <p className="mb-2">• 결제 영수증은 등록하신 이메일로 발송되었습니다.</p>
                <p className="mb-2">• 구매한 로그는 아카이브에서 언제든 확인할 수 있습니다.</p>
                <p>• 결제 관련 문의는 고객센터로 연락주세요.</p>
            </div>
        </div>
    );
}
