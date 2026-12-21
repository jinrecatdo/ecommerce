import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Phone,
  Star,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/axiosClient';
import { reviewApi } from '../../api/reviewApi';
import { sellerOrderApi } from '../../api/sellerOrderApi';
import { OrderStatusBadge } from '../../components/order/OrderStatusBadge';
import { OrderTimestamps } from '../../components/order/OrderTimestamps';
import { ProductThumbnail } from '../../components/product/ProductThumbnail';
import type { Order } from '../../types/order';
import { saveOrderActionTimestamp } from '../../utils/orderTimestampStorage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function SellerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isActing, setIsActing] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [itemReviews, setItemReviews] = useState<
    Record<number, { rating: number; comment?: string }>
  >({});

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    sellerOrderApi
      .getOrderById(id)
      .then((data) => {
        if (isCancelled) return;
        setOrder(data);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setOrder(null);
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải chi tiết đơn hàng của shop.')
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
  }, [id, requestKey]);

  useEffect(() => {
    if (!order || order.status !== 'COMPLETED') return;
    let isCancelled = false;

    const itemsWithoutInlineReview = order.items.filter(
      (item) =>
        item.rating === undefined &&
        item.reviewRating === undefined &&
        item.review?.rating === undefined
    );

    if (itemsWithoutInlineReview.length === 0) return;

    Promise.all(
      itemsWithoutInlineReview.map(async (item) => {
        try {
          const res = await reviewApi.getProductReviews(item.productId, 0, 50);
          const matched = res.content.find((r) => r.orderId === order.id);
          return matched
            ? {
                productId: item.productId,
                rating: matched.rating,
                comment: matched.comment,
              }
            : null;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (isCancelled) return;
      const nextMap: Record<number, { rating: number; comment?: string }> = {};
      results.forEach((entry) => {
        if (entry) {
          nextMap[entry.productId] = {
            rating: entry.rating,
            comment: entry.comment,
          };
        }
      });
      setItemReviews(nextMap);
    });

    return () => {
      isCancelled = true;
    };
  }, [order]);

  const runAction = async (
    action: () => Promise<Order>,
    successText: string,
    fallbackError: string
  ) => {
    if (!order) return;
    try {
      setIsActing(true);
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await action();
      let latest = updated;
      try {
        latest = await sellerOrderApi.getOrderById(order.id);
      } catch {
        // Keep response from action if GET fails
      }
      const nextStatus = latest?.status ?? updated?.status ?? order.status;
      const nowIso = new Date().toISOString();
      if (String(nextStatus).toUpperCase() === 'CANCELLED') {
        saveOrderActionTimestamp(order.id, 'cancelledAt', nowIso);
      } else if (String(nextStatus).toUpperCase() === 'COMPLETED') {
        saveOrderActionTimestamp(order.id, 'completedAt', nowIso);
      }
      setOrder((prev) => ({
        ...(prev ?? order),
        ...latest,
        status: nextStatus,
        ...(nextStatus === 'CANCELLED' &&
        !latest?.cancelledAt &&
        !latest?.canceledAt &&
        !latest?.cancelAt &&
        !latest?.updatedAt
          ? { cancelledAt: nowIso }
          : {}),
        ...(nextStatus === 'COMPLETED' &&
        !latest?.completedAt &&
        !latest?.completeAt &&
        !latest?.finishedAt &&
        !latest?.updatedAt
          ? { completedAt: nowIso }
          : {}),
      }));
      setActionMsg(successText);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, fallbackError));
    } finally {
      setIsActing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-14 animate-pulse rounded-lg bg-white" />
        <div className="h-64 animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Không tìm thấy đơn hàng
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {errorMsg || 'Đơn hàng không thuộc shop của bạn hoặc không tồn tại.'}
        </p>
        <div className="mt-4 flex gap-3">
          <Link
            to="/seller/orders"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại danh sách</span>
          </Link>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const canConfirm = order.status === 'PENDING';
  const canShip = order.status === 'CONFIRMED';
  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <Link
          to="/seller/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Đơn hàng của shop</span>
        </Link>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-slate-600">
            Mã đơn: {order.orderCode || order.id}
          </span>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {actionMsg && (
        <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>{actionMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Buyer / Shipping Info */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold tracking-wider text-slate-950 uppercase">
          Thông tin người mua &amp; Giao hàng
        </h2>
        <div className="grid grid-cols-1 gap-2.5 text-xs text-slate-700 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-slate-400" />
            <span>
              Người nhận: <strong>{order.receiverName || '—'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-slate-400" />
            <span>
              Số điện thoại: <strong>{order.phone || '—'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Địa chỉ: <strong>{order.shippingAddress || '—'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-slate-400" />
            <span>
              Thanh toán: <strong>{order.paymentMethod || 'COD'}</strong>
            </span>
          </div>
          {order.note && (
            <div className="sm:col-span-2 text-slate-600">
              Ghi chú: <span className="italic">{order.note}</span>
            </div>
          )}
        </div>
        <OrderTimestamps order={order} />
      </section>

      {/* Items */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-bold tracking-wider text-slate-950 uppercase">
          Sản phẩm trong đơn
        </div>

        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => {
            const title =
              item.productName || item.name || `Sản phẩm #${item.productId}`;
            const lineTotal =
              item.subtotal ?? item.totalPrice ?? item.price * item.quantity;

            const fallbackReview = itemReviews[item.productId];
            const displayRating =
              item.rating ??
              item.reviewRating ??
              item.review?.rating ??
              fallbackReview?.rating;
            const displayComment =
              item.comment ??
              item.reviewComment ??
              item.review?.comment ??
              fallbackReview?.comment;

            return (
              <div
                key={item.id ?? `${item.productId}-${idx}`}
                className="flex items-center justify-between gap-3 px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                    <ProductThumbnail
                      productId={item.productId}
                      item={item}
                      alt={title}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                    {order.status === 'COMPLETED' && displayRating !== undefined && (
                      <div className="mt-1.5 space-y-0.5">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-3.5 w-3.5 ${
                                starIdx < displayRating
                                  ? 'fill-blue-500 text-blue-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-[11px] font-semibold text-blue-600">
                            {displayRating}/5
                          </span>
                        </div>
                        {displayComment && (
                          <p className="text-xs italic text-slate-600">
                            &ldquo;{displayComment}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <span className="shrink-0 text-sm font-bold text-slate-900">
                  {formatPrice(lineTotal)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">
              Tổng tiền đơn hàng:
            </span>
            <span className="text-xl font-extrabold text-blue-600">
              {formatPrice(order.totalAmount)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canConfirm && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runAction(
                    () => sellerOrderApi.confirmOrder(order.id),
                    'Đã xác nhận đơn hàng.',
                    'Không thể xác nhận đơn hàng.'
                  )
                }
                className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Xác nhận đơn
              </button>
            )}

            {canShip && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runAction(
                    () => sellerOrderApi.shipOrder(order.id),
                    'Đã chuyển đơn sang trạng thái Đang giao hàng.',
                    'Không thể chuyển sang giao hàng.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
              >
                <Truck className="h-3.5 w-3.5" />
                <span>Giao hàng</span>
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runAction(
                    () => sellerOrderApi.cancelOrder(order.id),
                    'Đã hủy đơn hàng.',
                    'Không thể hủy đơn hàng.'
                  )
                }
                className="cursor-pointer rounded-md border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Hủy đơn hàng
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
