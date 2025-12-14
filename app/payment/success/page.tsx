import { Suspense } from 'react';
import SuccessContent from './SuccessContent';

export default function SuccessPage() {
    return (
        <div className="min-h-screen bg-black">
            <main className="container mx-auto px-4 py-16">
                <Suspense fallback={
                    <div className="flex items-center justify-center min-h-[400px]">
                        <div className="text-cyan-400">Processing...</div>
                    </div>
                }>
                    <SuccessContent />
                </Suspense>
            </main>
        </div>
    );
}
