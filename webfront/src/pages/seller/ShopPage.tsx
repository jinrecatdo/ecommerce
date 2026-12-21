import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Save,
  Store,
  XCircle,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { getApiErrorMessage } from '../../api/axiosClient';
import { shopApi } from '../../api/shopApi';
import { useAuth } from '../../context/useAuth';
import type { Shop } from '../../types/shop';
import { resolveShopStatus } from '../../utils/shopStatus';

const registerShopSchema = z.object({
  shopName: z.string().min(2, 'Tên cửa hàng tối thiểu 2 ký tự'),
  description: z.string().min(5, 'Vui lòng nhập mô tả cửa hàng'),
  logoUrl: z.string().optional(),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ cửa hàng'),
  phone: z
    .string()
    .regex(/^[0-9]{9,11}$/, 'Số điện thoại phải gồm 9-11 chữ số'),
});

const updateShopSchema = z.object({
  shopName: z.string().min(2, 'Tên cửa hàng tối thiểu 2 ký tự'),
  description: z.string().min(5, 'Vui lòng nhập mô tả cửa hàng'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ cửa hàng'),
  phone: z
    .string()
    .regex(/^[0-9]{9,11}$/, 'Số điện thoại phải gồm 9-11 chữ số'),
});

type RegisterShopFormValues = z.infer<typeof registerShopSchema>;
type UpdateShopFormValues = z.infer<typeof updateShopSchema>;

export function ShopPage() {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const checkTs = (location.state as { checkTs?: number } | null)?.checkTs ?? 0;

  const [shop, setShop] = useState<Shop | null>(null);
  const [showRegisterForm, setShowRegisterForm] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${reloadKey}|${checkTs}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  const registerForm = useForm<RegisterShopFormValues>({
    resolver: zodResolver(registerShopSchema),
    defaultValues: {
      shopName: '',
      description: '',
      logoUrl: '',
      address: '',
      phone: '',
    },
  });

  const updateForm = useForm<UpdateShopFormValues>({
    resolver: zodResolver(updateShopSchema),
    defaultValues: {
      shopName: '',
      description: '',
      address: '',
      phone: '',
    },
  });

  useEffect(() => {
    let isCancelled = false;

    shopApi
      .getMyShop()
      .then((data) => {
        if (isCancelled) return;
        setShop(data);
        setErrorMsg(null);
        if (data) {
          const resolved = resolveShopStatus(data, user?.role);
          if (resolved.category === 'APPROVED') {
            refreshUser().catch(() => {});
          }
          updateForm.reset({
            shopName: data.shopName ?? '',
            description: data.description ?? '',
            address: data.address ?? '',
            phone: data.phone ?? '',
          });
        }
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể kiểm tra thông tin cửa hàng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledKey(requestKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [requestKey, updateForm, refreshUser, user?.role]);

  const handleOpenReRegister = () => {
    if (shop) {
      registerForm.reset({
        shopName: shop.shopName ?? '',
        description: shop.description ?? '',
        logoUrl: shop.logoUrl ?? '',
        address: shop.address ?? '',
        phone: shop.phone ?? '',
      });
    }
    setStatusMsg(null);
    setShowRegisterForm(true);
  };

  const onSubmitRegister = async (values: RegisterShopFormValues) => {
    try {
      setStatusMsg(null);
      const created = await shopApi.registerShop(values);
      setShop(created);
      setShowRegisterForm(false);
      setStatusMsg({
        type: 'success',
        text: 'Đã gửi yêu cầu đăng ký mở cửa hàng thành công!',
      });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Đăng ký mở cửa hàng thất bại.'),
      });
    }
  };

  const onSubmitUpdate = async (values: UpdateShopFormValues) => {
    try {
      setStatusMsg(null);
      const updated = await shopApi.updateMyShop(values);
      setShop((prev) => ({
        ...(prev ?? { id: 0, shopName: values.shopName }),
        ...updated,
        shopName: updated?.shopName ?? values.shopName,
        description: updated?.description ?? values.description,
        address: updated?.address ?? values.address,
        phone: updated?.phone ?? values.phone,
      }));
      setStatusMsg({
        type: 'success',
        text: 'Cập nhật thông tin cửa hàng thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể cập nhật thông tin cửa hàng.'),
      });
    }
  };

  const handleLogoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setIsUploadingLogo(true);
      setStatusMsg(null);
      const res = await shopApi.uploadShopLogo(file);
      const nextLogoUrl = res?.logoUrl;
      if (nextLogoUrl) {
        setShop((prev) => (prev ? { ...prev, logoUrl: nextLogoUrl } : prev));
      } else {
        setReloadKey((k) => k + 1);
      }
      setStatusMsg({
        type: 'success',
        text: 'Cập nhật ảnh cửa hàng thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể tải ảnh cửa hàng lên.'),
      });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-32 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Không thể tải thông tin cửa hàng
        </p>
        <p className="mt-1 text-xs text-slate-500">{errorMsg}</p>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  const { rawStatus, category } = resolveShopStatus(shop, user?.role);
  const isApproved = Boolean(shop) && category === 'APPROVED';
  const isRejected = Boolean(shop) && category === 'REJECTED';
  const isLocked = Boolean(shop) && category === 'LOCKED';
  const isPending = Boolean(shop) && !isApproved && !isRejected && !isLocked;

  // Form đăng ký / đăng ký lại
  if ((!shop || isRejected) && showRegisterForm) {
    return (
      <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-950 px-6 py-5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold">
                {isRejected ? 'Đăng ký lại mở cửa hàng' : 'Đăng ký mở cửa hàng'}
              </h1>
              <p className="text-xs text-slate-300">
                Điền thông tin cửa hàng của bạn để gửi yêu cầu xét duyệt
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={registerForm.handleSubmit(onSubmitRegister)}
          className="space-y-4 p-6"
        >
          {statusMsg && (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tên cửa hàng
            </label>
            <input
              type="text"
              {...registerForm.register('shopName')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {registerForm.formState.errors.shopName && (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.shopName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả cửa hàng
            </label>
            <textarea
              rows={3}
              {...registerForm.register('description')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {registerForm.formState.errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Link ảnh logo (tùy chọn)
              </label>
              <input
                type="text"
                {...registerForm.register('logoUrl')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Địa chỉ cửa hàng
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

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowRegisterForm(false)}
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={registerForm.formState.isSubmitting}
              className="cursor-pointer rounded-md bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {registerForm.formState.isSubmitting
                ? 'Đang gửi...'
                : isRejected
                  ? 'Gửi lại yêu cầu'
                  : 'Đăng ký mở shop'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Chưa có shop -> Hỏi người dùng có muốn đăng ký mở shop không
  if (!shop) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Store className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-950">
          Bạn chưa có cửa hàng
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Bạn có muốn đăng ký mở shop để bắt đầu bán sản phẩm trên BlueShop
          không?
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Để sau
          </Link>
          <button
            type="button"
            onClick={() => {
              setStatusMsg(null);
              setShowRegisterForm(true);
            }}
            className="cursor-pointer rounded-md bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Có, đăng ký mở shop
          </button>
        </div>
      </div>
    );
  }

  // Trạng thái đang chờ duyệt
  if (isPending) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Clock className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-950">
          Không thể truy cập cửa hàng
        </h1>
        <span className="mt-2 inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[11px] font-bold text-blue-700">
          Trạng thái: {rawStatus || 'PENDING'}
        </span>
        <p className="mt-2 text-sm text-slate-600">
          Cửa hàng <strong>{shop.shopName}</strong> chưa được duyệt. Vui lòng
          chờ quản trị viên xét duyệt.
        </p>

        <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-700 space-y-1">
          <p>
            <span className="font-semibold">Tên shop:</span> {shop.shopName}
          </p>
          {shop.phone && (
            <p>
              <span className="font-semibold">Số điện thoại:</span> {shop.phone}
            </p>
          )}
          {shop.address && (
            <p>
              <span className="font-semibold">Địa chỉ:</span> {shop.address}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Kiểm tra lại</span>
          </button>
          <Link
            to="/"
            className="inline-flex rounded-md bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  // Trạng thái bị từ chối
  if (isRejected) {
    const reason = shop.rejectionReason || shop.reason;
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-950">
          Không thể truy cập cửa hàng
        </h1>
        <span className="mt-2 inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-0.5 text-[11px] font-bold text-red-700">
          Trạng thái: {rawStatus || 'REJECTED'}
        </span>
        <p className="mt-2 text-sm text-slate-600">
          Yêu cầu mở shop <strong>{shop.shopName}</strong> của bạn đã bị từ
          chối.
        </p>
        {reason && (
          <p className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            Lý do: {reason}
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Về trang chủ
          </Link>
          <button
            type="button"
            onClick={handleOpenReRegister}
            className="cursor-pointer rounded-md bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Đăng ký lại
          </button>
        </div>
      </div>
    );
  }

  // Trạng thái bị khóa
  if (isLocked) {
    const reason = shop.rejectionReason || shop.reason;
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-900">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-950">
          Không thể truy cập cửa hàng
        </h1>
        <span className="mt-2 inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-3 py-0.5 text-[11px] font-bold text-slate-800">
          Trạng thái: {rawStatus || 'BANNED'}
        </span>
        <p className="mt-2 text-sm text-slate-600">
          Cửa hàng <strong>{shop.shopName}</strong> đã bị khóa. Vui lòng liên
          hệ quản trị viên để được hỗ trợ.
        </p>
        {reason && (
          <p className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            Lý do: {reason}
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Kiểm tra lại</span>
          </button>
          <Link
            to="/"
            className="inline-flex rounded-md bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  // Shop đang hoạt động (ACTIVE / APPROVED) -> Hiển thị thông tin + sửa thông tin & logo + điều hướng quản lý
  return (
    <div className="space-y-4">
      {/* Shop Management Header + Tabs */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                Kênh Quản Lý Shop
              </h1>
              <p className="text-xs text-slate-300">
                Quản lý thông tin cửa hàng, sản phẩm và đơn hàng của shop
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap border-t border-slate-200 bg-white px-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 border-b-2 border-blue-600 px-4 py-3 text-xs font-bold text-blue-600"
          >
            <Store className="h-4 w-4" />
            <span>Thông tin Shop</span>
          </Link>
          <Link
            to="/seller/products"
            className="inline-flex items-center gap-1.5 border-b-2 border-transparent px-4 py-3 text-xs font-semibold text-slate-600 hover:text-slate-950"
          >
            <Package className="h-4 w-4" />
            <span>Quản lý sản phẩm</span>
          </Link>
          <Link
            to="/seller/orders"
            className="inline-flex items-center gap-1.5 border-b-2 border-transparent px-4 py-3 text-xs font-semibold text-slate-600 hover:text-slate-950"
          >
            <ClipboardList className="h-4 w-4" />
            <span>Đơn hàng của shop</span>
          </Link>
        </div>
      </div>

      {/* Shop Info + Logo Card */}
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="relative">
              {shop.logoUrl ? (
                <img
                  src={shop.logoUrl}
                  alt={shop.shopName}
                  className="h-16 w-16 rounded-full border-2 border-blue-600 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Store className="h-8 w-8" />
                </div>
              )}

              <label
                title="Đổi ảnh cửa hàng"
                className="absolute -right-1 -bottom-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-white shadow ring-2 ring-white hover:bg-blue-600"
              >
                <Camera className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploadingLogo}
                  onChange={(e) => void handleLogoChange(e)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {shop.shopName}
              </h2>
              <span className="mt-1 inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                Đang hoạt động
              </span>
              {isUploadingLogo && (
                <p className="mt-1 text-[11px] font-medium text-blue-600">
                  Đang tải ảnh lên Cloudinary...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Edit Shop Form */}
        <form
          onSubmit={updateForm.handleSubmit(onSubmitUpdate)}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="border-b border-slate-100 pb-2.5 text-sm font-bold text-slate-950 uppercase">
            Cập nhật thông tin cửa hàng
          </h3>

          {statusMsg && (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tên cửa hàng
            </label>
            <input
              type="text"
              {...updateForm.register('shopName')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {updateForm.formState.errors.shopName && (
              <p className="mt-1 text-xs text-red-600">
                {updateForm.formState.errors.shopName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả cửa hàng
            </label>
            <textarea
              rows={3}
              {...updateForm.register('description')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {updateForm.formState.errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {updateForm.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Số điện thoại
              </label>
              <div className="relative">
                <Phone className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  {...updateForm.register('phone')}
                  className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              {updateForm.formState.errors.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {updateForm.formState.errors.phone.message}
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
                  {...updateForm.register('address')}
                  className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              {updateForm.formState.errors.address && (
                <p className="mt-1 text-xs text-red-600">
                  {updateForm.formState.errors.address.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={updateForm.formState.isSubmitting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>
              {updateForm.formState.isSubmitting
                ? 'Đang lưu...'
                : 'Lưu thay đổi'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
