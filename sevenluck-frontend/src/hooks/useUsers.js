import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createUser,
  getUsers,
  resetUserPassword,
  updateUser,
} from "@/services/users.service";
import { parseApiError } from "@/utils/errorHandler";

export const userKeys = {
  all: ["users"],
  lists: () => [...userKeys.all, "list"],
  list: (params) => [...userKeys.lists(), params ?? {}],
};

function getSuccessMessage(result, fallback) {
  return result?.message || fallback;
}

function notifyError(error) {
  toast.error(parseApiError(error).message);
}

export function useUsersList(params = {}, options = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => getUsers(params),
    staleTime: 30_000,
    ...options,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(
        getSuccessMessage(result, "Admin baru berhasil didaftarkan."),
      );
    },
    onError: notifyError,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateUser(id, payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(
        getSuccessMessage(result, "Data admin berhasil diperbarui."),
      );
    },
    onError: notifyError,
  });
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, payload }) => resetUserPassword(id, payload),
    onSuccess: (result) => {
      toast.success(getSuccessMessage(result, "Password pengguna berhasil direset."));
    },
    onError: notifyError,
  });
}
