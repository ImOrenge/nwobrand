'use client';

import { useSearchParams, useRouter } from 'next/navigation';

export default function FailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const code = searchParams.get('code');
    const message = searchParams.get('message');
    const orderId = searchParams.get('orderId');

    const getErrorMessage = () => {
        if (message) return decodeURIComponent(message);

        // Common error codes
        const errorMessages: Record<string, string> = {
            'PAY_PROCESS_CANCELED': '사용자가 결제를 취소했습니다.',
            'PAY_PROCESS_ABORTED': '결제 진행 중 오류가 발생했습니다.',
            'REJECT_CARD_COMPANY': '카드사에서 승인을 거부했습니다.',
            'INVALID_CARD_NUMBER': '유효하지 않은 카드번호입니다.',
            'NOT_SUPPORTED_CARD': '지원하지 않는 카드입니다.',
            'EXCEED_MAX_AMOUNT': '결제 한도를 초과했습니다.',
            'INVALID_CARD_EXPIRATION': '카드 유효기간이 잘못되었습니다.',
            'INCORRECT_CARD_CVV': 'CVV 번호가 잘못되었습니다.',
            'INCORRECT_CARD_PASSWORD': '카드 비밀번호가 잘못되었습니다.',
            'EXCEED_MAX_DAILY_AMOUNT': '일일 결제 한도를 초과했습니다.',
        };

        return errorMessages[code || ''] || '결제 처리 중 오류가 발생했습니다.';
    };

    const handleRetry = () => {
        // Go back to the previous page (checkout)
        router.back();
    };

    return (
        <div className="max-w-2xl mx-auto">
            {/* Error Icon */}
            <div className="text-center mb-8">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20 mb-4">
                    <svg className="h-10 w-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-red-400 mb-2">결제에 실패했습니다</h1>
                <p className="text-gray-400">결제 처리 중 문제가 발생했습니다</p>
            </div>

            {/* Error Details */}
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6 mb-6">
                <h2 className="text-lg font-semibold text-red-400 mb-4">오류 정보</h2>
                <div className="space-y-3 text-sm">
                    {orderId && (
                        <div className="flex justify-between">
                            <span className="text-gray-400">주문번호</span>
                            <span className="text-gray-300 font-mono">{orderId}</span>
                        </div>
                    )}
                    {code && (
                        <div className="flex justify-between">
                            <span className="text-gray-400">오류 코드</span>
                            <span className="text-red-300 font-mono">{code}</span>
                        </div>
                    )}
                    <div className="border-t border-red-500/20 pt-3 mt-3">
                        <p className="text-red-300">{getErrorMessage()}</p>
                    </div>
                </div>
            </div>

            {/* Common Issues */}
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">자주 발생하는 문제</h2>
                <ul className="space-y-2 text-sm text-gray-400">
                    <li className="flex items-start">
                        <span className="text-cyan-400 mr-2">•</span>
                        <span>카드 한도 초과 - 다른 카드를 사용하거나 카드사에 문의해주세요</span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-cyan-400 mr-2">•</span>
                        <span>비밀번호 오류 - 카드 비밀번호를 다시 확인해주세요</span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-cyan-400 mr-2">•</span>
                        <span>카드사 승인 거부 - 카드사로 직접 문의가 필요합니다</span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-cyan-400 mr-2">•</span>
                        <span>네트워크 오류 - 잠시 후 다시 시도해주세요</span>
                    </li>
                </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-6">
                <button
                    onClick={handleRetry}
                    className="flex-1 rounded-lg bg-cyan-500 px-6 py-4 text-center text-lg font-semibold text-black transition-all hover:bg-cyan-400"
                >
                    다시 시도하기
                </button>
                <button
                    onClick={() => router.push('/logs')}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-800/50 px-6 py-4 text-center font-medium text-gray-300 transition-all hover:bg-gray-800"
                >
                    로그 목록으로
                </button>
            </div>

            {/* Help Notice */}
            <div className="rounded border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-300">
                <p className="font-semibold mb-2">💡 도움이 필요하신가요?</p>
                <p>계속 문제가 발생한다면 고객센터로 문의해주세요. 주문번호를 함께 알려주시면 더 빠르게 도와드릴 수 있습니다.</p>
            </div>
        </div>
    );
}
