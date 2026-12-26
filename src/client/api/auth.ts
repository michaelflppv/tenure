import { api } from '../lib/apiClient';
import type { CompanyProfile, LoginPayload, RegisterPayload, User } from '../models/auth';
import type { Subscription } from '../models/subscription';

export const fetchUser = async () => {
  const response = await api.get<{ data: User }>('/auth/me');
  return response.data;
};

export const login = async (credentials: LoginPayload) => {
  const { data } = await api.post<{
    data: { accessToken: string; refreshToken: string };
  }>('/auth/login', credentials);
  return data;
};

export interface RegisterResult {
  id: string;
  email: string;
  userRole: string;
  profile: unknown;
  accessToken: string;
  refreshToken: string;
}

export const register = async (payload: RegisterPayload) => {
  const { data } = await api.post<{ data: RegisterResult }>('/auth/register', payload);
  return data;
};

/**
 * Marks the mandatory post-registration plan-choice step as complete for the
 * current user by creating their Free Subscription.
 */
export const completePlanChoice = async (): Promise<Subscription> => {
  const { data } = await api.post<{ data: Subscription }>('/auth/plan-choice/complete', {});
  return data;
};

export const forgotPassword = async (email: string) => {
  const { data } = await api.post<{ data: { message: string } }>('/auth/forgot-password', {
    email,
  });
  return data;
};

export const resetPassword = async (token: string, password: string) => {
  const { data } = await api.post<{ data: { message: string } }>('/auth/reset-password', {
    token,
    password,
  });
  return data;
};

export const updateCompanyProfile = async (data: Partial<CompanyProfile>) => {
  const { data: updated } = await api.patch<{ data: CompanyProfile }>('/companies/profile', data);
  return updated;
};
