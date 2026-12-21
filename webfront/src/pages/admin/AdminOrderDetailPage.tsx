import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  MapPin,
  Phone,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import { OrderStatusBadge } from '../../components/order/OrderStatusBadge';
import { OrderTimestamps } from '../../components/order/OrderTimestamps';
import { ProductThumbnail } from '../../components/product/ProductThumbnail';
import type { Order } from '../../types/order';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    adminApi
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

  return (
    <div className="space-y-4">
      <AdminNav activeTab="orders" />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>

        {order && (
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-slate-600">
              Mã đơn: {order.orderCode || order.id}
            </span>
            <OrderStatusBadge status={order.status} />
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-36 animate-pulse rounded-lg bg-white" />
          <div className="h-64 animate-pulse rounded-lg bg-white" />
        </div>
      ) : !order ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <AlertCircle className="h-12 w-12 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Không tìm thấy đơn hàng
          </p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại</span>
            </button>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Thử lại
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Buyer / Shipping Info */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold tracking-wider text-slate-950 uppercase">
              Thông tin người nhận &amp; Thanh toán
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
                {order.shopName ||
                  order.sellerName ||
                  (order.shopId ? `Shop #${order.shopId}` : 'Cửa hàng')}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((item, idx) => {
                const title =
                  item.productName ||
                  item.name ||
                  `Sản phẩm #${item.productId}`;
                const lineTotal =
                  item.subtotal ?? item.totalPrice ?? item.price * item.quantity;

                return (
                  <div
                    key={item.id ?? `${item.productId}-${idx}`}
                    className="flex items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/admin/products/${item.productId}`}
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
                          to={`/admin/products/${item.productId}`}
                          className="text-sm font-medium text-slate-900 hover:text-blue-600"
                        >
                          {title}
                        </Link>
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

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-4">
              <span className="text-xs font-medium text-slate-600">
                Tổng tiền đơn hàng:
              </span>
              <span className="text-xl font-extrabold text-blue-600">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
