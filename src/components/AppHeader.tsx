"use client";

import { RotateCcw, ShieldCheck } from "lucide-react";

interface AppHeaderProps {
  onReset: () => void;
  showReset: boolean;
}

export function AppHeader({ onReset, showReset }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onReset}
          className="group flex min-w-0 items-center gap-2.5 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          aria-label="FileSure CIN Checker home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0f1f3a] text-white shadow-xs transition-transform duration-150 group-hover:scale-[1.03]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
              <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
              <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
              <path
                d="M9.5 11.7L11 13.2L14 9.8"
                stroke="#34d399"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate text-[14px] font-semibold tracking-tight text-slate-900 sm:text-[15px]">
              FileSure <span className="font-normal text-slate-500">CIN Checker</span>
            </span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-slate-400 sm:block">
              MCA Registry Verification
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {showReset && (
            <button
              type="button"
              onClick={onReset}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New search
            </button>
          )}
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-2.5 py-1 text-[11px] font-medium text-emerald-800 whitespace-nowrap"
            title="Connected using free FileSure sandbox key — zero wallet charges"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <ShieldCheck className="hidden h-3.5 w-3.5 text-emerald-600 sm:inline" />
            Sandbox Mode
          </span>
        </div>
      </div>
    </header>
  );
}
