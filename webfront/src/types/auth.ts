export interface User {
  id: string | number;
  username?: string;
  email: string;
  fullName?: string;
  name?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  role?: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  address: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface LoginPayload {
  usernameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  user?: User;
  message?: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  address: string;
  avatarUrl?: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}
