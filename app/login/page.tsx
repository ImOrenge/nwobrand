
import AuthForm from '@/components/auth/AuthForm'
import GridBackground from '@/components/GridBackground'
import SystemBar from '@/components/SystemBar'

export default function LoginPage() {
    return (
        <main className="min-h-screen bg-background relative overflow-hidden flex flex-col">
            <GridBackground />
            <SystemBar />

            <div className="flex-grow flex items-center justify-center p-4 relative z-10">
                <AuthForm view="login" />
            </div>
        </main>
    )
}
