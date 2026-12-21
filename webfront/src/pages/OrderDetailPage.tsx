import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Phone,
  Star,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/axiosClient';
import { orderApi } from '../api/orderApi';
import { reviewApi } from '../api/reviewApi';
import { OrderStatusBadge } from '../components/order/OrderStatusBadge';
import { OrderTimestamps } from '../components/order/OrderTimestamps';
import { ReviewModal } from '../components/order/ReviewModal';
import { ProductThumbnail } from '../components/product/ProductThumbnail';
import type { Order } from '../types/order';
import { saveOrderActionTimestamp } from '../utils/orderTimestampStorage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isActing, setIsActing] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [reviewTarget, setReviewTarget] = useState<{
    orderId: number;
    productId: number;
    productName: string;
  } | null>(null);
  const [itemReviews, setItemReviews] = useState<
    Record<number, { rating: number; comment?: string }>
  >({});

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    orderApi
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
          getApiErrorMessage(err, 'Không thể tải thông tin chi tiết đơn hàng.')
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

  const handleCancel = async () => {
    if (!order) return;
    try {
      setIsActing(true);
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await orderApi.cancelOrder(order.id);
      let latest = updated;
      try {
        latest = await orderApi.getOrderById(order.id);
      } catch {
        // Keep response from cancelOrder if GET fails
      }
      const nowIso = new Date().toISOString();
      saveOrderActionTimestamp(order.id, 'cancelledAt', nowIso);
      setOrder((prev) => ({
        ...(prev ?? order),
        ...latest,
        status: latest?.status || 'CANCELLED',
        cancelledAt:
          latest?.cancelledAt ||
          latest?.canceledAt ||
          latest?.cancelAt ||
          latest?.updatedAt ||
          nowIso,
      }));
      setActionMsg('Đơn hàng đã được hủy thành công.');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể hủy đơn hàng.'));
    } finally {
      setIsActing(false);
    }
  };

  const handleComplete = async () => {
    if (!order) return;
    try {
      setIsActing(true);
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await orderApi.completeOrder(order.id);
      let latest = updated;
      try {
        latest = await orderApi.getOrderById(order.id);
      } catch {
        // Keep response from completeOrder if GET fails
      }
      const nowIso = new Date().toISOString();
      saveOrderActionTimestamp(order.id, 'completedAt', nowIso);
      setOrder((prev) => ({
        ...(prev ?? order),
        ...latest,
        status: latest?.status || 'COMPLETED',
        completedAt:
          latest?.completedAt ||
          latest?.completeAt ||
          latest?.finishedAt ||
          latest?.updatedAt ||
          nowIso,
      }));
      setActionMsg('Đã xác nhận hoàn thành đơn hàng.');
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể xác nhận hoàn thành đơn hàng.')
      );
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
          {errorMsg || 'Đơn hàng không tồn tại hoặc bạn không có quyền xem.'}
        </p>
        <div className="mt-4 flex gap-3">
          <Link
            to="/orders"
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

  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';
  const canComplete = order.status === 'SHIPPING';
  const canReview = order.status === 'COMPLETED';

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Đơn hàng</span>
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

      {/* Shipping Info */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold tracking-wider text-slate-950 uppercase">
          Thông tin nhận hàng &amp; Thanh toán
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
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <Store className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-bold text-slate-900">
            {order.shopName || order.sellerName || 'Cửa hàng'}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => {
            const title =
              item.productName || item.name || `Sản phẩm #${item.productId}`;
            const lineTotal =
              item.subtotal ?? item.totalPrice ?? item.price * item.quantity;

            const fallbackReview = itemReviews[item.productId];
            const myRating =
              item.rating ??
              item.reviewRating ??
              item.review?.rating ??
              fallbackReview?.rating;
            const myComment =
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
                  <Link
                    to={`/products/${item.productId}`}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100"
                  >
                    <ProductThumbnail
                      productId={item.productId}
                      item={item}
                      alt={title}
                    />
                  </Link>
                  <div>
                    <Link
                      to={`/products/${item.productId}`}
                      className="text-sm font-medium text-slate-900 hover:text-blue-600"
                    >
                      {title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                    {canReview && myRating !== undefined && (
                      <div className="mt-1.5 space-y-0.5">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-medium text-slate-500">
                            Đánh giá của bạn:
                          </span>
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-3.5 w-3.5 ${
                                starIdx < myRating
                                  ? 'fill-blue-500 text-blue-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                          <span className="ml-0.5 text-[11px] font-semibold text-blue-600">
                            {myRating}/5
                          </span>
                        </div>
                        {myComment && (
                          <p className="text-xs italic text-slate-600">
                            &ldquo;{myComment}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-bold text-slate-900">
                    {formatPrice(lineTotal)}
                  </span>

                  {canReview && (
                    <button
                      type="button"
                      onClick={() =>
                        setReviewTarget({
                          orderId: order.id,
                          productId: item.productId,
                          productName: title,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-600 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <Star className="h-3.5 w-3.5 fill-blue-500 text-blue-500" />
                      <span>
                        {myRating !== undefined ? 'Sửa đánh giá' : 'Đánh giá'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">
              Tổng thanh toán:
            </span>
            <span className="text-xl font-extrabold text-blue-600">
              {formatPrice(order.totalAmount)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {canCancel && (
              <button
                type="button"
                disabled={isActing}
                onClick={() => void handleCancel()}
                className="cursor-pointer rounded-md border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Hủy đơn hàng
              </button>
            )}

            {canComplete && (
              <button
                type="button"
                disabled={isActing}
                onClick={() => void handleComplete()}
                className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Xác nhận hoàn thành
              </button>
            )}
          </div>
        </div>
      </section>

      {reviewTarget && (
        <ReviewModal
          orderId={reviewTarget.orderId}
          productId={reviewTarget.productId}
          productName={reviewTarget.productName}
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => {
            setReviewTarget(null);
            setActionMsg('Cảm ơn bạn! Đánh giá sản phẩm đã được ghi nhận.');
            setReloadKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
