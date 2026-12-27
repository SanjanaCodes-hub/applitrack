import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <LoginForm />
      <p className="mt-6 text-center text-xs text-slate-500">
        Powered by Next.js, TypeScript, and Supabase PostgreSQL with Row-Level Security.
      </p>
    </main>
  );
}
