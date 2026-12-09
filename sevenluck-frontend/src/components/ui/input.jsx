import * as React from "react";

import { cn } from "@/utils/cn";

function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 shadow-xs outline-none transition-colors placeholder:text-slate-400 selection:bg-neutral-200 selection:text-neutral-900 focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
export default Input;
