import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMe, updateMe } from '@/lib/api/auth'
import { useAuthStore } from '@/store/auth.store'

export const profileKeys = {
  me: ['profile', 'me'] as const,
}

export function useProfile() {
  const setUser = useAuthStore((s) => s.setUser)

  const query = useQuery({
    queryKey: profileKeys.me,
    queryFn: getMe,
    staleTime: 2 * 60 * 1000,
  })

  // Keep the persisted zustand user in sync with the fresh server copy
  if (query.data) {
    const stored = useAuthStore.getState().user
    if (
      stored &&
      (stored.id !== query.data.id ||
        stored.name !== query.data.name ||
        stored.profileImage !== query.data.profileImage ||
        stored.role !== query.data.role)
    ) {
      setUser(query.data)
    }
  }

  return query
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)

  return useMutation({
    mutationFn: updateMe,
    onSuccess: (user) => {
      setUser(user)
      queryClient.setQueryData(profileKeys.me, user)
    },
  })
}