"use client";

import { FileCode2, Globe, Landmark } from "lucide-react";

const FORMATS = [
  {
    code: "CIN",
    length: "21 characters",
    pattern: "U/L + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits",
    description: "Corporate Identification Number for Indian private & public companies.",
    Icon: FileCode2,
  },
  {
    code: "LLPIN",
    length: "8 characters",
    pattern: "3 letters + hyphen + 4 digits (AAA-1234)",
    description: "Limited Liability Partnership Identification Number.",
    Icon: Landmark,
  },
  {
    code: "FCIN",
    length: "6 characters",
    pattern: "F + 5 digits (F00000)",
    description: "Foreign Company Identification Number registered in India.",
    Icon: Globe,
  },
];

export function IdentifierGuide() {
  return (
    <section
      aria-labelledby="identifier-guide-heading"
      className="mt-12 border-t border-slate-200/80 pt-8"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2
          id="identifier-guide-heading"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Supported MCA Identifier Formats
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {FORMATS.map(({ code, length, pattern, description, Icon }) => (
          <div
            key={code}
            className="rounded-xl border border-slate-200/80 bg-white/80 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Icon className="h-4 w-4 text-slate-500" />
                {code}
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                {length}
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-blue-700/90">
              {pattern}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
