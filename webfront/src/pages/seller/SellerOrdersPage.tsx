import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Package,
  PackageOpen,
  Search,
  Store,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/axiosClient';
import { sellerOrderApi } from '../../api/sellerOrderApi';
import { OrderStatusBadge } from '../../components/order/OrderStatusBadge';
import { ProductThumbnail } from '../../components/product/ProductThumbnail';
import type { Order, OrderStatus } from '../../types/order';
import { saveOrderActionTimestamp } from '../../utils/orderTimestampStorage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

const STATUS_TABS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export function SellerOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeStatus =
    (searchParams.get('status') as OrderStatus) || 'PENDING';
  const orderCode = searchParams.get('orderCode') ?? '';
  const page = Number(searchParams.get('page') ?? '0') || 0;

  const [orderCodeInput, setOrderCodeInput] = useState<string>(orderCode);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${activeStatus}|${orderCode}|${page}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    sellerOrderApi
      .getOrders({
        status: activeStatus || undefined,
        orderCode: orderCode || undefined,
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
          getApiErrorMessage(err, 'Không thể tải danh sách đơn hàng của shop.')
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
  }, [activeStatus, orderCode, page, requestKey]);

  const updateParams = (
    status: OrderStatus,
    nextPage = 0,
    nextOrderCode = orderCode
  ) => {
    const next = new URLSearchParams();
    next.set('status', status);
    if (nextOrderCode.trim()) {
      next.set('orderCode', nextOrderCode.trim());
    }
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  const handleSearchOrderCode = (e: FormEvent) => {
    e.preventDefault();
    updateParams(activeStatus, 0, orderCodeInput);
  };

  const runAction = async (
    orderId: number,
    action: () => Promise<Order>,
    successText: string,
    fallbackError: string
  ) => {
    try {
      setBusyOrderId(orderId);
      setErrorMsg(null);
      setActionMsg(null);
      await action();
      if (successText.toLowerCase().includes('hủy')) {
        saveOrderActionTimestamp(orderId, 'cancelledAt');
      }
      setActionMsg(successText);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, fallbackError));
    } finally {
      setBusyOrderId(null);
    }
  };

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
                Quản lý sản phẩm, hình ảnh, tồn kho và đơn hàng của shop
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap border-t border-slate-200 bg-white px-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 border-b-2 border-transparent px-4 py-3 text-xs font-semibold text-slate-600 hover:text-slate-950"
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
            className="inline-flex items-center gap-1.5 border-b-2 border-blue-600 px-4 py-3 text-xs font-bold text-blue-600"
          >
            <ClipboardList className="h-4 w-4" />
            <span>Đơn hàng của shop</span>
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-xs">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatus === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => updateParams(tab.value, 0)}
              className={`shrink-0 cursor-pointer border-b-2 px-4 py-3 text-xs font-semibold transition-colors sm:flex-1 ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Order Code Search */}
      <form
        onSubmit={handleSearchOrderCode}
        className="flex flex-wrap items-center justify-end gap-2 rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs"
      >
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={orderCodeInput}
            onChange={(e) => setOrderCodeInput(e.target.value)}
            placeholder="Tìm theo mã đơn hàng..."
            className="w-full rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-blue-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="cursor-pointer rounded-md bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Tìm mã đơn
        </button>
      </form>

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

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-lg border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <PackageOpen className="h-12 w-12 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Chưa có đơn hàng nào
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Shop chưa có đơn hàng nào ở trạng thái này.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canConfirm = order.status === 'PENDING';
            const canShip = order.status === 'CONFIRMED';
            const canCancel =
              order.status === 'PENDING' || order.status === 'CONFIRMED';
            const isBusy = busyOrderId === order.id;

            return (
              <section
                key={order.id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs"
              >
                {/* Top */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <UserIcon className="h-4 w-4 text-blue-600" />
                    <span className="font-bold text-slate-900">
                      {order.receiverName || 'Khách hàng'}
                    </span>
                    {order.phone && (
                      <>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-600">{order.phone}</span>
                      </>
                    )}
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">
                      Mã đơn: {order.orderCode || order.id}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                {/* Items */}
                <Link
                  to={`/seller/orders/${order.id}`}
                  className="block divide-y divide-slate-100 transition-colors hover:bg-slate-50/50"
                >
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

                        <span className="shrink-0 text-sm font-semibold text-slate-900">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    );
                  })}
                </Link>

                {/* Bottom Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-600">Tổng đơn:</span>
                    <span className="text-base font-extrabold text-blue-600">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/seller/orders/${order.id}`}
                      className="rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                    >
                      Xem chi tiết
                    </Link>

                    {canConfirm && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void runAction(
                            order.id,
                            () => sellerOrderApi.confirmOrder(order.id),
                            `Đã xác nhận đơn hàng #${order.id}.`,
                            'Không thể xác nhận đơn hàng.'
                          )
                        }
                        className="cursor-pointer rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Xác nhận đơn
                      </button>
                    )}

                    {canShip && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void runAction(
                            order.id,
                            () => sellerOrderApi.shipOrder(order.id),
                            `Đơn hàng #${order.id} đã chuyển sang trạng thái Đang giao hàng.`,
                            'Không thể chuyển sang giao hàng.'
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Giao hàng</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void runAction(
                            order.id,
                            () => sellerOrderApi.cancelOrder(order.id),
                            `Đã hủy đơn hàng #${order.id}.`,
                            'Không thể hủy đơn hàng.'
                          )
                        }
                        className="cursor-pointer rounded-md border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => updateParams(activeStatus, page - 1)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => updateParams(activeStatus, idx)}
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
            onClick={() => updateParams(activeStatus, page + 1)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
