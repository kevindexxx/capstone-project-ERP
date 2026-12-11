import { cn } from "@/utils/cn";

/**
 * Header halaman responsif: judul + deskripsi + slot aksi.
 * Wrapper teks memakai min-w-0 flex-1 agar judul tidak pernah terlipat per huruf
 * saat action slot mengambil ruang di breakpoint sm ke atas.
 */
export function PageHeader({
  title,
  description,
  action,
  className,
  titleClassName,
  descriptionClassName,
  actionClassName,
}) {
  return (
    <header
      className={cn(
        "flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <h1
          className={cn(
            "break-words text-2xl font-semibold tracking-tight text-neutral-900",
            titleClassName,
          )}
        >
          {title}
        </h1>
        {description && (
          <p
            className={cn(
              "mt-1 text-sm leading-relaxed text-neutral-500",
              descriptionClassName,
            )}
          >
            {description}
          </p>
        )}
      </div>

      {action && (
        <div
          className={cn(
            "flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto sm:justify-end",
            actionClassName,
          )}
        >
          {action}
        </div>
      )}
    </header>
  );
}

export default PageHeader;
