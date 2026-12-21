import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { Logo } from '../components/common/Logo';

const emailSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

const resetSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
  newPassword: z.string().min(6, 'Mật khẩu mới tối thiểu 6 ký tự'),
});

type EmailFormValues = z.infer<typeof emailSchema>;
type ResetFormValues = z.infer<typeof resetSchema>;

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
  });

  const resetForm = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmitEmail = async (data: EmailFormValues) => {
    try {
      setServerError(null);
      setServerSuccess(null);
      const res = await authApi.forgotPassword({ email: data.email.trim() });
      setTargetEmail(data.email.trim());
      setStep('reset');
      setResendCooldown(60);
      setServerSuccess(
        res?.message || `Mã OTP 6 số đã được gửi tới email ${data.email}.`
      );
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, 'Không thể gửi yêu cầu quên mật khẩu.')
      );
    }
  };

  const onSubmitReset = async (data: ResetFormValues) => {
    try {
      setServerError(null);
      setServerSuccess(null);
      await authApi.resetPassword({
        email: targetEmail,
        otp: data.otp.trim(),
        newPassword: data.newPassword,
      });
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage:
            'Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.',
        },
      });
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.')
      );
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !targetEmail) return;
    try {
      setIsResending(true);
      setServerError(null);
      setServerSuccess(null);
      const res = await authApi.forgotPassword({ email: targetEmail });
      setResendCooldown(60);
      setServerSuccess(res?.message || 'Đã gửi lại mã OTP mới vào email.');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Không thể gửi lại mã OTP.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-8">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="bg-slate-950 px-6 py-5 text-white">
          <Logo variant="light" />
          <p className="mt-2 text-xs text-slate-300">
            {step === 'email'
              ? 'Quên mật khẩu — nhập email để nhận mã OTP 6 số'
              : `Nhập mã OTP đã gửi tới ${targetEmail} và đặt mật khẩu mới`}
          </p>
        </div>

        <div className="p-6">
          {serverError && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {serverSuccess && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span>{serverSuccess}</span>
            </div>
          )}

          {step === 'email' ? (
            <form
              key="email-form"
              autoComplete="off"
              onSubmit={emailForm.handleSubmit(onSubmitEmail)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="off"
                    {...emailForm.register('email')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {emailForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {emailForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={emailForm.formState.isSubmitting}
                className="w-full cursor-pointer rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {emailForm.formState.isSubmitting
                  ? 'Đang gửi OTP...'
                  : 'Gửi mã OTP'}
              </button>

              <p className="pt-1 text-center text-xs text-slate-500">
                Nhớ lại mật khẩu?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Quay lại đăng nhập
                </Link>
              </p>
            </form>
          ) : (
            <form
              key="reset-form"
              autoComplete="off"
              onSubmit={resetForm.handleSubmit(onSubmitReset)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mã OTP (6 chữ số)
                </label>
                <div className="relative">
                  <KeyRound className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    {...resetForm.register('otp')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm tracking-widest focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {resetForm.formState.errors.otp && (
                  <p className="mt-1 text-xs text-red-600">
                    {resetForm.formState.errors.otp.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu mới
                </label>
                <div className="relative">
                  <Lock className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 6 ký tự"
                    {...resetForm.register('newPassword')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-9 text-sm focus:border-blue-600 focus:outline-none"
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
                {resetForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {resetForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={resetForm.formState.isSubmitting}
                className="w-full cursor-pointer rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {resetForm.formState.isSubmitting
                  ? 'Đang đặt lại...'
                  : 'Đặt lại mật khẩu'}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setServerError(null);
                    setServerSuccess(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-slate-600 hover:text-slate-950"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Đổi email</span>
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0 || isResending}
                  onClick={() => void handleResendOtp()}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-blue-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
                  />
                  <span>
                    {resendCooldown > 0
                      ? `Gửi lại OTP (${resendCooldown}s)`
                      : 'Gửi lại mã OTP'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
