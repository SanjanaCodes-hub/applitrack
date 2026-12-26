"use client";

interface NavbarProps {
  onAddClick: () => void;
}

export function Navbar({ onAddClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
            A
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight text-slate-900">AppliTrack</p>
            <p className="text-xs text-slate-500">Internship Pipeline</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.99]"
        >
          <span aria-hidden="true">+</span>
          <span>Add Application</span>
        </button>
      </div>
    </header>
  );
}