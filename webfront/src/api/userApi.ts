import axiosClient from './axiosClient';
import type {
  ChangePasswordPayload,
  UpdateProfilePayload,
  User,
} from '../types/auth';

interface Wrapped<T> {
  data?: T;
}

function unwrap<T>(res: T | Wrapped<T>): T {
  if (res && typeof res === 'object' && 'data' in res && res.data !== undefined) {
    return res.data;
  }
  return res as T;
}

export const userApi = {
  async getProfile(): Promise<User> {
    const res = (await axiosClient.get('/api/users/me')) as unknown as
      | User
      | Wrapped<User>;
    return unwrap(res);
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const res = (await axiosClient.put(
      '/api/users/me',
      payload
    )) as unknown as User | Wrapped<User>;
    return unwrap(res);
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await axiosClient.put('/api/users/me/password', payload);
  },

  async uploadAvatar(file: File): Promise<User | { avatarUrl?: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = (await axiosClient.put('/api/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })) as unknown as
      | (User | { avatarUrl?: string })
      | Wrapped<User | { avatarUrl?: string }>;
    return unwrap(res);
  },
};
