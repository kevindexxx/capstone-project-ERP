import { useEffect, useState } from "react";

/**
 * Menunda pembaruan nilai hingga pengguna berhenti mengetik.
 * Berguna untuk input pencarian agar tidak membanjiri API.
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
