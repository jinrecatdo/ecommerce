import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { getApiErrorMessage } from '../api/axiosClient';
import { orderApi } from '../api/orderApi';
import { ProductThumbnail } from '../components/product/ProductThumbnail';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import type { OrderPreviewResponse } from '../types/order';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

const checkoutSchema = z.object({
  receiverName: z.string().min(2, 'Vui lòng nhập tên người nhận'),
  phone: z
    .string()
    .regex(/^[0-9]{9,11}$/, 'Số điện thoại phải gồm 9-11 chữ số'),
  shippingAddress: z.string().min(5, 'Vui lòng nhập địa chỉ giao hàng'),
  paymentMethod: z.enum(['COD', 'WALLET']),
  note: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const stateProductIds = (
    location.state as { productIds?: number[] } | null
  )?.productIds;
  const productIds =
    stateProductIds && stateProductIds.length > 0
      ? stateProductIds
      : cart.items.map((item) => item.productId);

  const productIdsKey = productIds.join(',');

  const [preview, setPreview] = useState<OrderPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isEditingAddress, setIsEditingAddress] = useState<boolean>(
    !user?.phone || !user?.address
  );
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoadingPreview =
    productIds.length > 0 && settledKey !== productIdsKey;

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      receiverName: user?.fullName || user?.name || user?.username || '',
      phone: user?.phone || '',
      shippingAddress: user?.address || '',
      paymentMethod: 'COD',
      note: '',
    },
  });

  const currentReceiver = getValues('receiverName');
  const currentPhone = getValues('phone');
  const currentAddress = getValues('shippingAddress');

  useEffect(() => {
    if (productIds.length === 0) return;
    let isCancelled = false;

    orderApi
      .previewOrders({ productIds })
      .then((data) => {
        if (isCancelled) return;
        setPreview(data);
        setPreviewError(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setPreviewError(
          getApiErrorMessage(err, 'Không thể tải thông tin xem trước đơn hàng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledKey(productIdsKey);
        }
      });

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productIdsKey]);

  const onSubmit = async (values: CheckoutFormValues) => {
    if (productIds.length === 0) return;
    try {
      setSubmitError(null);
      await orderApi.createOrder({
        productIds,
        receiverName: values.receiverName,
        phone: values.phone,
        shippingAddress: values.shippingAddress,
        paymentMethod: values.paymentMethod,
        note: values.note?.trim() || undefined,
      });
      await refreshCart();
      navigate('/orders', {
        replace: true,
        state: { orderSuccess: 'Đặt hàng thành công!' },
      });
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(err, 'Đặt hàng thất bại. Vui lòng thử lại.')
      );
    }
  };

  if (productIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
        <ShoppingBag className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Chưa có sản phẩm nào để thanh toán
        </p>
        <Link
          to="/cart"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại giỏ hàng</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <h1 className="text-base font-bold text-slate-950 sm:text-lg">
          Thanh toán đơn hàng
        </h1>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại giỏ hàng</span>
        </Link>
      </div>

      {previewError && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{previewError}</span>
        </div>
      )}

      {submitError && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Virtual Orders Grouped by Shop */}
        <div className="space-y-4 lg:col-span-7">
          {isLoadingPreview ? (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
              <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-200" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-200" />
            </div>
          ) : (
            preview?.shops.map((shop, idx) => (
              <section
                key={shop.shopId ?? shop.sellerId ?? idx}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
                  <Store className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-900">
                    {shop.shopName}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {shop.items.map((item) => {
                    const title =
                      item.productName ||
                      item.name ||
                      `Sản phẩm #${item.productId}`;
                    const lineTotal =
                      item.subtotal ??
                      item.totalPrice ??
                      item.price * item.quantity;

                    return (
                      <div
                        key={item.id ?? item.productId}
                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                            <ProductThumbnail
                              productId={item.productId}
                              item={item}
                              alt={title}
                            />
                          </div>
                          <div>
                            <p className="line-clamp-1 text-sm font-medium text-slate-900">
                              {title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {formatPrice(item.price)} × {item.quantity}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-sm font-bold text-slate-900">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-blue-50/40 px-5 py-3 text-xs">
                  <span className="font-medium text-slate-600">
                    Tổng tiền đơn shop:
                  </span>
                  <span className="text-sm font-bold text-blue-600">
                    {formatPrice(shop.totalAmount)}
                  </span>
                </div>
              </section>
            ))
          )}
        </div>

        {/* Right: Shipping Info & Payment */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-950 uppercase">
              Thông tin nhận hàng
            </h2>
            <button
              type="button"
              onClick={() => setIsEditingAddress((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              {isEditingAddress ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Xong</span>
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Thay đổi</span>
                </>
              )}
            </button>
          </div>

          {!isEditingAddress ? (
            <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span className="font-bold text-slate-900">
                  {currentReceiver || 'Chưa có tên người nhận'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>{currentPhone || 'Chưa có số điện thoại'}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>{currentAddress || 'Chưa có địa chỉ giao hàng'}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên người nhận
                </label>
                <div className="relative">
                  <UserIcon className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    {...register('receiverName')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {errors.receiverName && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.receiverName.message}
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
                    {...register('phone')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Địa chỉ giao hàng
                </label>
                <div className="relative">
                  <MapPin className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    {...register('shippingAddress')}
                    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {errors.shippingAddress && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.shippingAddress.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Hidden error display when collapsed */}
          {!isEditingAddress &&
            (errors.receiverName || errors.phone || errors.shippingAddress) && (
              <p className="text-xs text-red-600">
                Vui lòng bấm &quot;Thay đổi&quot; để bổ sung đầy đủ thông tin
                nhận hàng hợp lệ.
              </p>
            )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Phương thức thanh toán
            </label>
            <div className="relative">
              <CreditCard className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <select
                {...register('paymentMethod')}
                className="w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                <option value="WALLET">Thanh toán qua ví</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ghi chú cho người bán
            </label>
            <textarea
              rows={2}
              placeholder="Ví dụ: Giao giờ hành chính"
              {...register('note')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                Tổng thanh toán ({preview?.shops.length ?? 0} đơn):
              </span>
              <span className="text-xl font-extrabold text-blue-600">
                {formatPrice(preview?.grandTotal ?? 0)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoadingPreview}
              className="mt-4 w-full cursor-pointer rounded-md bg-slate-950 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-600 disabled:opacity-60"
            >
              {isSubmitting ? 'Đang xử lý đặt hàng...' : 'Đặt hàng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
