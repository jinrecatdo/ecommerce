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
  MapPin,
  Phone,
  RefreshCw,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/useAuth';

const registerSchema = z.object({
  username: z.string().min(3, 'Tên đăng nhập tối thiểu 3 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  fullName: z.string().min(2, 'Vui lòng nhập họ và tên'),
  phone: z
    .string()
    .regex(/^[0-9]{9,11}$/, 'Số điện thoại phải gồm 9-11 chữ số'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ chi tiết'),
});

const otpSchema = z.object({
  otp: z.string().min(4, 'Vui lòng nhập mã OTP'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type OtpFormValues = z.infer<typeof otpSchema>;

export function RegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [registeredEmail, setRegisteredEmail] = useState<string>('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const otpForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
  });

  const onSubmitRegister = async (data: RegisterFormValues) => {
    try {
      setServerError(null);
      setServerSuccess(null);
      const res = await authApi.register(data);
      setRegisteredEmail(data.email);
      setStep('verify');
      setResendCooldown(60);
      setServerSuccess(
        res?.message || `Mã OTP đã được gửi tới email ${data.email}.`
      );
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Đăng ký thất bại.'));
    }
  };

  const onSubmitVerifyOtp = async (data: OtpFormValues) => {
    try {
      setServerError(null);
      setServerSuccess(null);
      const res = await authApi.verifyOtp({
        email: registeredEmail,
        otp: data.otp.trim(),
      });

      if (res?.user) {
        setSession(res.user);
        navigate('/', { replace: true });
        return;
      }

      navigate('/login', {
        replace: true,
        state: { registeredMessage: 'Xác thực OTP thành công! Hãy đăng nhập.' },
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Xác thực OTP thất bại.'));
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !registeredEmail) return;
    try {
      setIsResending(true);
      setServerError(null);
      setServerSuccess(null);
      const res = await authApi.resendOtp({ email: registeredEmail });
      setResendCooldown(60);
      setServerSuccess(res?.message || 'Đã gửi lại mã OTP mới vào email.');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Không thể gửi lại mã OTP.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center py-8">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="bg-slate-950 px-6 py-5 text-white">
          <Logo variant="light" />
          <p className="mt-2 text-xs text-slate-300">
            {step === 'register'
              ? 'Tạo tài khoản mới — nhận mã OTP xác thực qua Email'
              : `Nhập mã OTP đã gửi tới ${registeredEmail}`}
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

          {step === 'register' ? (
            <form
              key="register-form"
              autoComplete="off"
              onSubmit={registerForm.handleSubmit(onSubmitRegister)}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tên đăng nhập
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      autoComplete="off"
                      {...registerForm.register('username')}
                      className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  {registerForm.formState.errors.username && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.username.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    
                    {...registerForm.register('fullName')}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {registerForm.formState.errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.fullName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email nhận OTP
                  </label>
                  <div className="relative">
                    <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="email@gmail.com"
                      {...registerForm.register('email')}
                      className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  {registerForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.email.message}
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
                      
                      {...registerForm.register('phone')}
                      className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  {registerForm.formState.errors.phone && (
                    <p className="mt-1 text-xs text-red-600">
                      {registerForm.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 6 ký tự"
                    {...registerForm.register('password')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute top-2.5 right-3 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {registerForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {registerForm.formState.errors.password.message}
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
                    
                    {...registerForm.register('address')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {registerForm.formState.errors.address && (
                  <p className="mt-1 text-xs text-red-600">
                    {registerForm.formState.errors.address.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={registerForm.formState.isSubmitting}
                className="w-full cursor-pointer rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {registerForm.formState.isSubmitting
                  ? 'Đang gửi OTP...'
                  : 'Đăng ký & Gửi mã OTP'}
              </button>

              <p className="pt-1 text-center text-xs text-slate-500">
                Đã có tài khoản?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Đăng nhập ngay
                </Link>
              </p>
            </form>
          ) : (
            <form
              key="otp-form"
              autoComplete="off"
              onSubmit={otpForm.handleSubmit(onSubmitVerifyOtp)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mã OTP xác thực
                </label>
                <div className="relative">
                  <KeyRound className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    {...otpForm.register('otp')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm tracking-widest focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {otpForm.formState.errors.otp && (
                  <p className="mt-1 text-xs text-red-600">
                    {otpForm.formState.errors.otp.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={otpForm.formState.isSubmitting}
                className="w-full cursor-pointer rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {otpForm.formState.isSubmitting
                  ? 'Đang xác thực...'
                  : 'Xác thực OTP & Hoàn tất'}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('register');
                    setServerError(null);
                    setServerSuccess(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-slate-600 hover:text-slate-950"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Quay lại</span>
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
