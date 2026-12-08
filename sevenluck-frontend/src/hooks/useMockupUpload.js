import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { uploadMockupImages } from "@/services/uploads.service";
import { parseApiError } from "@/utils/errorHandler";

function getErrorMessage(error) {
  const parsed = parseApiError(error);
  return (
    parsed?.message ||
    "Gagal mengunggah mockup desain. Silakan coba lagi."
  );
}

/**
 * Hook upload mockup desain baju.
 * Menggunakan TanStack Query useMutation agar status loading/error konsisten.
 */
export function useMockupUpload(options = {}) {
  const mutation = useMutation({
    mutationFn: async (files) => uploadMockupImages(files),
    onError: (error) => {
      toast.error(getErrorMessage(error));
      options.onError?.(error);
    },
    ...options,
  });

  const uploadMockups = async (files) => mutation.mutateAsync(files);

  return {
    ...mutation,
    uploadMockups,
    isUploading: mutation.isPending,
  };
}

export default useMockupUpload;
