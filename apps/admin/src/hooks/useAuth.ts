import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API, type AdminUser, type ChangeEmailInput, type ChangePasswordInput, type LoginInput } from '@apl/shared';
import { api, ApiError } from '../lib/api';

export const ME_KEY = ['auth', 'me'] as const;

/** Usuário logado (null = sem sessão). */
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await api.get<AdminUser>(API.auth.me);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<AdminUser>(API.auth.login, input),
    onSuccess: (user) => qc.setQueryData(ME_KEY, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ ok: true }>(API.auth.logout),
    onSettled: () => {
      qc.clear();
      qc.setQueryData(ME_KEY, null);
    },
  });
}

export function useChangeEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangeEmailInput) => api.put<AdminUser>(API.auth.email, input),
    onSuccess: (user) => qc.setQueryData(ME_KEY, user),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => api.put<{ ok: true }>(API.auth.password, input),
  });
}
