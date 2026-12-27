"use client";

import { signOut } from "@/app/login/actions";

interface NavbarProps {
  userEmail: string;
  onAddClick: () => void;
}

export function Navbar({ userEmail, onAddClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
            A
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight text-slate-900">AppliTrack</p>
            <p className="hidden text-xs text-slate-500 sm:block">Internship Pipeline</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className="hidden max-w-[180px] truncate text-xs text-slate-500 md:inline"
            title={userEmail}
          >
            {userEmail}
          </span>

          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
            >
              Sign Out
            </button>
          </form>

          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.99] sm:px-3.5 sm:text-sm"
          >
            <span aria-hidden="true">+</span>
            <span className="hidden sm:inline">Add Application</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}