import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MapPin,
  Phone,
  Save,
  User as UserIcon,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getApiErrorMessage } from '../api/axiosClient';
import { userApi } from '../api/userApi';
import { useAuth } from '../context/useAuth';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Vui lòng nhập họ và tên'),
  phone: z
    .string()
    .regex(/^[0-9]{9,11}$/, 'Số điện thoại phải gồm 9-11 chữ số'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ'),
  avatarUrl: z.string().optional(),
});

const passwordSchema = z
  .object({
    oldPassword: z.string().min(6, 'Mật khẩu cũ tối thiểu 6 ký tự'),
    newPassword: z.string().min(6, 'Mật khẩu mới tối thiểu 6 ký tự'),
    confirmPassword: z.string().min(6, 'Vui lòng xác nhận mật khẩu mới'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState<boolean>(false);
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
      avatarUrl: user?.avatarUrl || '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const hasLoadedRef = useRef<boolean>(false);

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    let isCancelled = false;

    userApi
      .getProfile()
      .then((profile) => {
        if (isCancelled || !profile) return;
        updateUser(profile);
        profileForm.reset({
          fullName: profile.fullName || profile.name || '',
          phone: profile.phone || '',
          address: profile.address || '',
          avatarUrl: profile.avatarUrl || '',
        });
      })
      .catch(() => {
        // Fallback to current AuthContext user
      });

    return () => {
      isCancelled = true;
    };
  }, [profileForm, updateUser]);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingAvatar(true);
      setStatusMsg(null);
      const res = await userApi.uploadAvatar(file);
      const nextAvatarUrl = res?.avatarUrl;
      if (nextAvatarUrl && user) {
        updateUser({ ...user, avatarUrl: nextAvatarUrl });
        profileForm.setValue('avatarUrl', nextAvatarUrl);
      }
      setStatusMsg({
        type: 'success',
        text: 'Cập nhật ảnh đại diện thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể tải ảnh đại diện lên.'),
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const onSubmitProfile = async (data: ProfileFormValues) => {
    try {
      setStatusMsg(null);
      const nextAvatarUrl =
        (data.avatarUrl || user?.avatarUrl || '').trim() || undefined;
      const updated = await userApi.updateProfile({
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        ...(nextAvatarUrl ? { avatarUrl: nextAvatarUrl } : {}),
      });
      const mergedUser = {
        ...(user ?? { id: 0, email: '' }),
        ...updated,
        fullName: updated?.fullName ?? data.fullName.trim(),
        phone: updated?.phone ?? data.phone.trim(),
        address: updated?.address ?? data.address.trim(),
      };
      updateUser(mergedUser);
      profileForm.reset({
        fullName: mergedUser.fullName || mergedUser.name || '',
        phone: mergedUser.phone || '',
        address: mergedUser.address || '',
        avatarUrl: mergedUser.avatarUrl || '',
      });
      setStatusMsg({
        type: 'success',
        text: 'Cập nhật thông tin hồ sơ thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Cập nhật hồ sơ thất bại.'),
      });
    }
  };

  const onSubmitPassword = async (data: PasswordFormValues) => {
    try {
      setStatusMsg(null);
      await userApi.changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      passwordForm.reset();
      setStatusMsg({
        type: 'success',
        text: 'Đổi mật khẩu thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Đổi mật khẩu thất bại.'),
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="relative">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName || user.username || 'Avatar'}
                className="h-16 w-16 rounded-full border-2 border-blue-600 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white">
                <UserIcon className="h-8 w-8" />
              </div>
            )}

            <label
              title="Đổi ảnh đại diện"
              className="absolute -right-1 -bottom-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-white shadow ring-2 ring-white hover:bg-blue-600"
            >
              <Camera className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleAvatarChange(e)}
                disabled={isUploadingAvatar}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-950">
              {user?.fullName || user?.name || user?.username || 'Thành viên'}
            </h1>
            <p className="text-xs text-slate-500">
              @{user?.username || 'user'} • {user?.email}
            </p>
            {isUploadingAvatar && (
              <p className="mt-1 text-[11px] font-medium text-blue-600">
                Đang tải ảnh lên Cloudinary...
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Đăng xuất</span>
        </button>
      </div>

      {/* Tabs + Form Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              setStatusMsg(null);
            }}
            className={`inline-flex cursor-pointer items-center gap-2 px-5 py-3 text-xs font-semibold transition-colors ${
              activeTab === 'profile'
                ? 'border-b-2 border-blue-600 bg-white text-blue-700'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <UserIcon className="h-4 w-4" />
            <span>Hồ sơ của tôi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('password');
              setStatusMsg(null);
            }}
            className={`inline-flex cursor-pointer items-center gap-2 px-5 py-3 text-xs font-semibold transition-colors ${
              activeTab === 'password'
                ? 'border-b-2 border-blue-600 bg-white text-blue-700'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            <span>Đổi mật khẩu</span>
          </button>
        </div>

        <div className="p-6">
          {statusMsg && (
            <div
              className={`mb-4 flex items-start gap-2 rounded-md border p-3 text-xs ${
                statusMsg.type === 'success'
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {activeTab === 'profile' ? (
            <form
              onSubmit={profileForm.handleSubmit(onSubmitProfile)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Họ và tên
                </label>
                <input
                  type="text"
                  {...profileForm.register('fullName')}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {profileForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">
                    {profileForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số điện thoại
                </label>
                <div className="relative">
                  <Phone className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    {...profileForm.register('phone')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {profileForm.formState.errors.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {profileForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Địa chỉ
                </label>
                <div className="relative">
                  <MapPin className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    {...profileForm.register('address')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {profileForm.formState.errors.address && (
                  <p className="mt-1 text-xs text-red-600">
                    {profileForm.formState.errors.address.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={profileForm.formState.isSubmitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {profileForm.formState.isSubmitting
                    ? 'Đang lưu...'
                    : 'Lưu thay đổi'}
                </span>
              </button>
            </form>
          ) : (
            <form
              onSubmit={passwordForm.handleSubmit(onSubmitPassword)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu hiện tại
                </label>
                <div className="relative">
                  <input
                    type={showOldPassword ? 'text' : 'password'}
                    {...passwordForm.register('oldPassword')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-3 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword((prev) => !prev)}
                    aria-label={
                      showOldPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                    }
                    className="absolute top-2.5 right-3 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    {showOldPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.oldPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.oldPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu mới
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    {...passwordForm.register('newPassword')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-3 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                    }
                    className="absolute top-2.5 right-3 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Xác nhận mật khẩu mới
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...passwordForm.register('confirmPassword')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-3 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                    }
                    className="absolute top-2.5 right-3 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {passwordForm.formState.isSubmitting
                    ? 'Đang cập nhật...'
                    : 'Đổi mật khẩu'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
