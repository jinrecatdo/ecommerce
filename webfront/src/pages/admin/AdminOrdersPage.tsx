import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  Search,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import { OrderStatusBadge } from '../../components/order/OrderStatusBadge';
import { ProductThumbnail } from '../../components/product/ProductThumbnail';
import type { Order, OrderStatus } from '../../types/order';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

const STATUS_OPTIONS: Array<{ value: '' | OrderStatus; label: string }> = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);

  const [statusFilter, setStatusFilter] = useState<'' | OrderStatus>('');
  const [shopIdInput, setShopIdInput] = useState<string>('');
  const [userIdInput, setUserIdInput] = useState<string>('');
  const [orderCodeInput, setOrderCodeInput] = useState<string>('');

  const [appliedShopId, setAppliedShopId] = useState<string>('');
  const [appliedUserId, setAppliedUserId] = useState<string>('');
  const [appliedOrderCode, setAppliedOrderCode] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const requestKey = `${statusFilter}|${appliedShopId}|${appliedUserId}|${appliedOrderCode}|${page}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    adminApi
      .getOrders({
        status: statusFilter,
        shopId: appliedShopId,
        userId: appliedUserId,
        orderCode: appliedOrderCode,
        page,
        size: 10,
      })
      .then((res) => {
        if (isCancelled) return;
        setOrders(res.content);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải danh sách đơn hàng.')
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
  }, [
    statusFilter,
    appliedShopId,
    appliedUserId,
    appliedOrderCode,
    page,
    requestKey,
  ]);

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setAppliedShopId(shopIdInput.trim());
    setAppliedUserId(userIdInput.trim());
    setAppliedOrderCode(orderCodeInput.trim());
  };

  return (
    <div className="space-y-4">
      <AdminNav activeTab="orders" />

      {/* Filters */}
      <form
        onSubmit={handleFilterSubmit}
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(0);
              setStatusFilter(e.target.value as '' | OrderStatus);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            inputMode="numeric"
            value={shopIdInput}
            onChange={(e) => setShopIdInput(e.target.value.replace(/\D/g, ''))}
            placeholder="ID Shop..."
            className="w-28 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
          />

          <input
            type="text"
            inputMode="numeric"
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value.replace(/\D/g, ''))}
            placeholder="ID User..."
            className="w-28 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={orderCodeInput}
              onChange={(e) => setOrderCodeInput(e.target.value)}
              placeholder="Tìm theo mã đơn..."
              className="w-full rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Lọc đơn
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-lg bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <PackageOpen className="h-12 w-12 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Không tìm thấy đơn hàng nào
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <section
              key={order.id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-slate-900">
                    Mã đơn: {order.orderCode || order.id}
                  </span>
                  {(order.shopName || order.shopId) && (
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Store className="h-3.5 w-3.5 text-blue-600" />
                      {order.shopName || `Shop #${order.shopId}`}
                    </span>
                  )}
                  {order.receiverName && (
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                      {order.receiverName}
                    </span>
                  )}
                </div>

                <OrderStatusBadge status={order.status} />
              </div>

              <div className="divide-y divide-slate-100">
                {order.items.map((item, idx) => {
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
                      key={item.id ?? `${order.id}-${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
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
                          <p className="text-xs text-slate-500">
                            {formatPrice(item.price)} × {item.quantity}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-semibold text-slate-900">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs">
                <span className="text-slate-500">
                  Thanh toán: <strong>{order.paymentMethod || 'COD'}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-600">Tổng tiền:</span>
                    <span className="text-base font-extrabold text-blue-600">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                  >
                    Xem chi tiết
                  </Link>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              className={`h-9 min-w-9 cursor-pointer rounded px-2.5 text-xs font-semibold transition-colors ${
                idx === page
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600'
              }`}
            >
              {idx + 1}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
