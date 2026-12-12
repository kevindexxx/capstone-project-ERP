import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Loader2, Plus, Search } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatRupiah } from "@/utils/formatters";

function normalizeOption(option) {
  if (!option) return null;

  if (typeof option === "string") {
    const name = option.trim();
    return name ? { id: name, name, category: null, default_price: 0 } : null;
  }

  const name = String(option.name ?? "").trim();
  if (!name) return null;

  return {
    id: option.id ?? name,
    name,
    category: option.category ?? null,
    default_price: Number(option.default_price) || 0,
    is_legacy: Boolean(option.is_legacy),
    is_fallback: Boolean(option.is_fallback),
  };
}

function mergeOptions(base = [], extra = []) {
  const map = new Map();

  [...base, ...extra].forEach((option) => {
    const normalized = normalizeOption(option);
    if (!normalized) return;

    const key = normalized.name.toLowerCase();
    if (!map.has(key)) map.set(key, normalized);
  });

  return Array.from(map.values());
}

function resolveCreatedOption(created, fallbackName) {
  const source = created?.data ?? created;
  return (
    normalizeOption(source) ??
    normalizeOption({ name: fallbackName, default_price: 0 })
  );
}

/**
 * Combobox dropdown dengan fitur pencarian + tambah opsi baru.
 *
 * @param {string} [id]
 * @param {string} [name]
 * @param {string} [value] - nama produk terpilih
 * @param {(value: string, option: object) => void} [onChange]
 * @param {() => void} [onBlur]
 * @param {Array<{id?: number|string, name: string, category?: string|null, default_price?: number}>} [options]
 * @param {(name: string) => Promise<object>} [onCreateOption] - harus mengembalikan produk baru
 * @param {boolean} [isLoading]
 * @param {boolean} [disabled]
 * @param {boolean} [invalid]
 * @param {string} [highlightClassName] - class highlight amber dari ekstraksi AI
 */
export function CreatableCombobox({
  id = "creatable-combobox",
  name,
  value,
  onChange,
  onBlur,
  options = [],
  onCreateOption,
  isLoading = false,
  disabled = false,
  invalid = false,
  placeholder = "Pilih atau cari jenis produk...",
  className,
  highlightClassName,
  "aria-describedby": ariaDescribedBy,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [creating, setCreating] = useState(false);
  const [createdOptions, setCreatedOptions] = useState([]);
  const [position, setPosition] = useState(null);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const displayValue =
    typeof value === "string" ? value.trim() : value == null ? "" : String(value);

  const mergedOptions = useMemo(
    () => mergeOptions(options, createdOptions),
    [createdOptions, options],
  );

  const displayOptions = useMemo(() => {
    if (!displayValue) return mergedOptions;

    const exists = mergedOptions.some(
      (option) => option.name.toLowerCase() === displayValue.toLowerCase(),
    );
    if (exists) return mergedOptions;

    return [
      {
        id: "__legacy__",
        name: displayValue,
        category: null,
        default_price: 0,
        is_legacy: true,
      },
      ...mergedOptions,
    ];
  }, [displayValue, mergedOptions]);

  const selectedOption = useMemo(
    () =>
      displayOptions.find(
        (option) => option.name.toLowerCase() === displayValue.toLowerCase(),
      ) ?? null,
    [displayOptions, displayValue],
  );

  const query = search.trim().toLowerCase();

  const filteredOptions = useMemo(() => {
    if (!query) return displayOptions;

    return displayOptions.filter(
      (option) =>
        option.name.toLowerCase().includes(query) ||
        (option.category ?? "").toLowerCase().includes(query),
    );
  }, [displayOptions, query]);

  const trimmedSearch = search.trim();
  const canCreate =
    Boolean(onCreateOption) &&
    !disabled &&
    trimmedSearch.length >= 2 &&
    trimmedSearch.length <= 80 &&
    !displayOptions.some(
      (option) => option.name.toLowerCase() === trimmedSearch.toLowerCase(),
    );

  const updatePosition = useCallback(() => {
    const element = triggerRef.current;
    if (!element || typeof window === "undefined") return;

    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(
      Math.max(rect.width, 280),
      Math.max(viewportWidth - 16, 200),
    );
    const left = Math.min(
      Math.max(rect.left, 8),
      Math.max(viewportWidth - width - 8, 8),
    );

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < 300 && spaceAbove > spaceBelow;
    const available = (openUp ? spaceAbove : spaceBelow) - 16;
    const maxHeight = Math.max(160, Math.min(320, available));

    setPosition(
      openUp
        ? {
            left,
            width,
            bottom: viewportHeight - rect.top + 6,
            maxHeight,
          }
        : {
            left,
            width,
            top: rect.bottom + 6,
            maxHeight,
          },
    );
  }, []);

  const closeDropdown = useCallback(
    ({ blur = true } = {}) => {
      setIsOpen(false);
      setSearch("");
      setActiveIndex(-1);
      if (blur) onBlur?.();
    },
    [onBlur],
  );

  const openDropdown = useCallback(() => {
    if (disabled) return;
    updatePosition();
    setIsOpen(true);
    setSearch("");
    setActiveIndex(-1);
  }, [disabled, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event) => {
      if (containerRef.current?.contains(event.target)) return;
      if (panelRef.current?.contains(event.target)) return;
      closeDropdown();
    };

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeDropdown();
    };

    const handleScroll = (event) => {
      if (panelRef.current?.contains(event.target)) return;
      updatePosition();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [closeDropdown, isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (disabled && isOpen) closeDropdown({ blur: false });
  }, [closeDropdown, disabled, isOpen]);

  const handleSelect = (option) => {
    onChange?.(option.name, option);
    closeDropdown();
  };

  const handleCreate = async () => {
    if (!canCreate || creating) return;

    const nextName = trimmedSearch;
    setCreating(true);

    try {
      const created = await onCreateOption(nextName);
      const createdOption = resolveCreatedOption(created, nextName);

      setCreatedOptions((previous) =>
        mergeOptions(previous, createdOption ? [createdOption] : []),
      );
      setIsOpen(false);
      setSearch("");
      setActiveIndex(-1);
      onChange?.(createdOption?.name ?? nextName, createdOption);
      onBlur?.();
    } catch {
      // Toast error sudah ditangani oleh hook mutasi pemanggil.
    } finally {
      setCreating(false);
    }
  };

  const handleSearchKeyDown = (event) => {
    const total = filteredOptions.length + (canCreate ? 1 : 0);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (total === 0) return;
      setActiveIndex((current) => (current + 1) % total);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (total === 0) return;
      setActiveIndex((current) => (current <= 0 ? total - 1 : current - 1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
        handleSelect(filteredOptions[activeIndex]);
      } else if (activeIndex === filteredOptions.length && canCreate) {
        handleCreate();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeDropdown();
    }
  };

  const panel =
    isOpen && position && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={`${id}-panel`}
            role="dialog"
            aria-label="Pilih jenis produk"
            style={position}
            className="fixed z-[80] flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl"
          >
            <div className="border-b border-slate-100 p-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  id={`${id}-search`}
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setActiveIndex(-1);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Cari jenis produk..."
                  autoComplete="off"
                  spellCheck={false}
                  role="searchbox"
                  aria-controls={`${id}-listbox`}
                  aria-activedescendant={
                    activeIndex >= 0 && activeIndex < filteredOptions.length
                      ? `${id}-option-${activeIndex}`
                      : canCreate && activeIndex === filteredOptions.length
                        ? `${id}-create`
                        : undefined
                  }
                  className="h-9 w-full rounded-md border border-slate-200 bg-white pl-8 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200"
                />
              </div>
            </div>

            <div
              id={`${id}-listbox`}
              role="listbox"
              aria-label="Daftar produk"
              className="overflow-y-auto p-1"
              style={{
                maxHeight: Math.max(100, (position.maxHeight ?? 320) - 56),
              }}
            >
              {isLoading && filteredOptions.length === 0 && (
                <div className="flex items-center justify-center gap-2 px-3 py-4 text-xs text-slate-500">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Memuat produk...
                </div>
              )}

              {!isLoading && filteredOptions.length === 0 && !canCreate && (
                <p className="px-3 py-4 text-center text-xs leading-relaxed text-slate-500">
                  Tidak ada produk yang cocok.
                </p>
              )}

              {filteredOptions.map((option, index) => {
                const isSelected =
                  option.name.toLowerCase() === displayValue.toLowerCase();
                const isActive = activeIndex === index;

                return (
                  <button
                    key={option.id ?? `${option.name}-${index}`}
                    id={`${id}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                      isActive && "bg-slate-100",
                      isSelected && !isActive && "bg-yellow-50",
                    )}
                  >
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                      {isSelected ? (
                        <Check
                          className="size-4 text-amber-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className="size-1.5 rounded-full bg-slate-300"
                          aria-hidden="true"
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-slate-900">
                          {option.name}
                        </span>
                        {option.is_legacy && (
                          <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-700">
                            Lama
                          </span>
                        )}
                      </span>

                      {(option.category || option.default_price > 0) && (
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                          {option.category && (
                            <span className="truncate">{option.category}</span>
                          )}
                          {option.default_price > 0 && (
                            <span className="font-mono-num text-slate-600">
                              {formatRupiah(option.default_price)}
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}

              {canCreate && (
                <button
                  id={`${id}-create`}
                  type="button"
                  disabled={creating}
                  onMouseEnter={() => setActiveIndex(filteredOptions.length)}
                  onClick={handleCreate}
                  className={cn(
                    "mt-1 flex w-full items-center gap-2 border-t border-slate-100 px-2.5 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-70",
                    activeIndex === filteredOptions.length
                      ? "bg-amber-50 text-amber-900"
                      : "text-slate-700 hover:bg-amber-50/70",
                  )}
                >
                  {creating ? (
                    <Loader2
                      className="size-4 shrink-0 animate-spin text-amber-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus
                      className="size-4 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 truncate">
                    Tambah{" "}
                    <span className="font-semibold">"{trimmedSearch}"</span>{" "}
                    sebagai produk baru
                  </span>
                </button>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        ref={triggerRef}
        id={id}
        name={name}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-panel` : undefined}
        aria-invalid={invalid ? "true" : undefined}
        aria-describedby={ariaDescribedBy}
        onClick={() => (isOpen ? closeDropdown() : openDropdown())}
        title={displayValue || undefined}
        className={cn(
          "flex h-9 w-full min-w-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 shadow-xs outline-none transition-colors focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200 disabled:cursor-not-allowed disabled:opacity-50",
          !invalid && highlightClassName,
          invalid &&
            "border-rose-300 focus-visible:border-rose-300 focus-visible:ring-rose-100",
          className,
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            !displayValue && "text-slate-400",
          )}
        >
          {displayValue || placeholder}
        </span>

        {selectedOption?.default_price > 0 && (
          <span className="font-mono-num hidden shrink-0 text-[11px] text-slate-500 sm:inline">
            {formatRupiah(selectedOption.default_price)}
          </span>
        )}

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-slate-400 transition-transform",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {panel}
    </div>
  );
}

export default CreatableCombobox;
