"use client";

import { useActionState, useState } from "react";
import {
  signIn,
  signInAsDemo,
  signUp,
  type AuthFormState,
} from "@/app/login/actions";

const initialState: AuthFormState = {};

export function LoginForm() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [authState, authAction, isAuthPending] = useActionState(
    mode === "signin" ? signIn : signUp,
    initialState
  );
  const [demoState, demoAction, isDemoPending] = useActionState(
    signInAsDemo,
    initialState
  );

  const errorMessage = authState.error ?? demoState.error;

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
          A
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight text-slate-900">
            AppliTrack
          </h1>
          <p className="text-xs text-slate-500">
            Track internships, OAs, interviews &amp; offers
          </p>
        </div>
      </div>

      {/* Prominent Demo CTA for recruiters & founders */}
      <form action={demoAction} className="mt-6">
        <button
          type="submit"
          disabled={isDemoPending || isAuthPending}
          className="flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDemoPending
            ? "Loading demo workspace..."
            : "Try Demo Account (22 seeded apps)"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-400">or use email</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Sign In / Sign Up Tabs */}
      <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`rounded-md py-1.5 transition ${
            mode === "signin"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-md py-1.5 transition ${
            mode === "signup"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Create Account
        </button>
      </div>

      {errorMessage && (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {errorMessage}
        </p>
      )}

      {authState.message && (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {authState.message}
        </p>
      )}

      <form action={authAction} className="mt-4 space-y-4">
        <div>
          <label htmlFor="email" className="text-xs font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <div>
          <label htmlFor="password" className="text-xs font-medium text-slate-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder={mode === "signin" ? "Enter your password" : "Min. 6 characters"}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <button
          type="submit"
          disabled={isAuthPending || isDemoPending}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAuthPending
            ? mode === "signin"
              ? "Signing in..."
              : "Creating account..."
            : mode === "signin"
              ? "Sign In"
              : "Create Account"}
        </button>
      </form>
    </div>
  );
}