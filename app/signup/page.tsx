import { AuthForm } from "@/components/auth-form"

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">BlogHub</h1>
          <p className="text-muted-foreground mt-2">Share your thoughts with the world</p>
        </div>
        <AuthForm mode="signup" />
      </div>
    </main>
  )
}
