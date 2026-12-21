import axiosClient from './axiosClient';
import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  User,
  VerifyOtpPayload,
} from '../types/auth';

interface Wrapped<T> {
  data?: T;
  message?: string;
}

function unwrap<T>(res: T | Wrapped<T>): T {
  if (res && typeof res === 'object' && 'data' in res && res.data !== undefined) {
    return res.data;
  }
  return res as T;
}

export const authApi = {
  async register(payload: RegisterPayload): Promise<{ message?: string }> {
    const res = (await axiosClient.post(
      '/api/auth/register',
      payload
    )) as unknown as { message?: string } | Wrapped<{ message?: string }>;
    return unwrap(res);
  },

  async resendOtp(payload: ResendOtpPayload): Promise<{ message?: string }> {
    const res = (await axiosClient.post(
      '/api/auth/register/resend-otp',
      payload
    )) as unknown as { message?: string } | Wrapped<{ message?: string }>;
    return unwrap(res);
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthResponse> {
    const res = (await axiosClient.post(
      '/api/auth/register/verify',
      payload
    )) as unknown as AuthResponse | Wrapped<AuthResponse>;
    return unwrap(res);
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = (await axiosClient.post(
      '/api/auth/login',
      payload
    )) as unknown as AuthResponse | Wrapped<AuthResponse>;
    return unwrap(res);
  },

  async getMe(): Promise<User> {
    const res = (await axiosClient.get('/api/auth/me')) as unknown as
      | User
      | Wrapped<User>;
    return unwrap(res);
  },

  async logout(): Promise<void> {
    await axiosClient.post('/api/auth/logout');
  },

  async forgotPassword(
    payload: ForgotPasswordPayload
  ): Promise<{ message?: string }> {
    const res = (await axiosClient.post(
      '/api/auth/forgot-password',
      payload
    )) as unknown as { message?: string } | Wrapped<{ message?: string }>;
    return unwrap(res);
  },

  async resetPassword(
    payload: ResetPasswordPayload
  ): Promise<{ message?: string }> {
    const res = (await axiosClient.post(
      '/api/auth/forgot-password/reset',
      payload
    )) as unknown as { message?: string } | Wrapped<{ message?: string }>;
    return unwrap(res);
  },
};
