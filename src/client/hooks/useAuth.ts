import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  completePlanChoice as apiCompletePlanChoice,
  fetchUser,
  login as apiLogin,
  register as apiRegister,
} from '../api/auth';
import { clearTokens, setTokens } from '../lib/token';
import { useNavigate } from 'react-router';
import { userKeys } from '../lib/queryKeys';
import { SUBSCRIPTION_STATUS_KEY } from './useCheckout';

export const useAuth = () => {
  const { data: user, isLoading } = useQuery({
    queryKey: userKeys.current,
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  return { user, isLoading, isAuthenticated: !!user };
};

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Parameters<typeof apiLogin>[0]) => {
      const tokens = await apiLogin(credentials);
      setTokens(tokens);
      return await fetchUser();
    },
    onSuccess: user => {
      queryClient.setQueryData(userKeys.current, user);
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      clearTokens();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate('/login');
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Parameters<typeof apiRegister>[0]) => {
      const data = await apiRegister(payload);
      // Registration issues tokens immediately, so the new account is signed in
      // without a separate login step.
      setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      return await fetchUser();
    },
    onSuccess: user => {
      queryClient.setQueryData(userKeys.current, user);
    },
  });
};

/**
 * Marks the mandatory post-registration plan-choice step as complete for the
 * current user. Seeds the subscription-status cache with the subscription
 * returned by the mutation.
 */
export const useCompletePlanChoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: apiCompletePlanChoice,
    onSuccess: async subscription => {
      await queryClient.cancelQueries({ queryKey: SUBSCRIPTION_STATUS_KEY });
      queryClient.setQueryData(SUBSCRIPTION_STATUS_KEY, subscription);
      await queryClient.invalidateQueries({ queryKey: userKeys.current });
    },
  });
};
