import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

/**
 * Input password reusable dengan tombol tampil/sembunyi.
 * - Kompatibel dengan react-hook-form (forwardRef).
 * - Tombol toggle type="button" agar tidak men-submit form.
 * - Menyembunyikan ikon reveal bawaan Edge via CSS global (index.css).
 */
export const PasswordInput = forwardRef(function PasswordInput(
  {
    className,
    containerClassName,
    leftIcon: LeftIcon,
    toggleClassName,
    disabled,
    defaultVisible = false,
    ...props
  },
  ref
) {
  const [visible, setVisible] = useState(defaultVisible);

  return (
    <div className={cn("relative", containerClassName)}>
      {LeftIcon ? (
        <LeftIcon
          className={cn(
            "pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 text-neutral-400",
            disabled && "opacity-50"
          )}
          aria-hidden="true"
        />
      ) : null}
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        disabled={disabled}
        className={cn("pr-10", LeftIcon && "pl-8", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className={cn(
          "absolute right-0 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 disabled:opacity-50",
          toggleClassName
        )}
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        aria-pressed={visible}
        disabled={disabled}
        tabIndex={-1}
      >
        {visible ? (
          <EyeOff className="size-4" aria-hidden="true" />
        ) : (
          <Eye className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
});

export default PasswordInput;
