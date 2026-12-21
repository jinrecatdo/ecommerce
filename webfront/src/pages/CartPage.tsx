import {
  AlertCircle,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/axiosClient';
import { ProductThumbnail } from '../components/product/ProductThumbnail';
import { useCart } from '../context/useCart';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function CartPage() {
  const {
    cart,
    isLoading,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<number | null>(null);
  const [deselectedIds, setDeselectedIds] = useState<number[]>([]);

  const allProductIds = cart.items.map((item) => item.productId);
  const selectedIds = allProductIds.filter((id) => !deselectedIds.includes(id));
  const isAllSelected =
    allProductIds.length > 0 && selectedIds.length === allProductIds.length;

  const selectedItems = cart.items.filter((item) =>
    selectedIds.includes(item.productId)
  );
  const selectedTotalCount = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const selectedTotalAmount = selectedItems.reduce(
    (sum, item) => sum + (item.subtotal ?? item.price * item.quantity),
    0
  );

  const toggleItemSelection = (productId: number) => {
    setDeselectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setDeselectedIds(allProductIds);
    } else {
      setDeselectedIds([]);
    }
  };

  const handleCheckout = () => {
    if (selectedIds.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 sản phẩm để mua hàng.');
      return;
    }
    navigate('/checkout', { state: { productIds: selectedIds } });
  };

  const runAction = async (
    productId: number | null,
    action: () => Promise<void>
  ) => {
    try {
      setErrorMsg(null);
      setBusyProductId(productId);
      await action();
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể cập nhật giỏ hàng. Vui lòng thử lại.')
      );
    } finally {
      setBusyProductId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-950 sm:text-lg">
              Giỏ hàng của tôi
            </h1>
            <p className="text-xs text-slate-500">
              {cart.totalItems > 0
                ? `${cart.totalItems} sản phẩm trong giỏ`
                : 'Chưa có sản phẩm nào'}
            </p>
          </div>
        </div>

        {cart.items.length > 0 && (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void runAction(null, clearCart)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-500 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa toàn bộ giỏ hàng</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <ShoppingBag className="h-14 w-14 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Giỏ hàng của bạn đang trống
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hãy khám phá thêm các sản phẩm nổi bật trên BlueMarket nhé.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center rounded-md bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Items List */}
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
            <div className="hidden grid-cols-12 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
              <div className="col-span-5 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-600"
                />
                <span>Sản phẩm</span>
              </div>
              <div className="col-span-2 text-center">Đơn giá</div>
              <div className="col-span-2 text-center">Số lượng</div>
              <div className="col-span-2 text-right">Thành tiền</div>
              <div className="col-span-1 text-center">Thao tác</div>
            </div>

            <div className="divide-y divide-slate-100">
              {cart.items.map((item) => {
                const title =
                  item.productName || item.name || `Sản phẩm #${item.productId}`;
                const lineTotal = item.subtotal ?? item.price * item.quantity;
                const isItemBusy = busyProductId === item.productId;
                const isChecked = selectedIds.includes(item.productId);

                return (
                  <div
                    key={item.id ?? item.productId}
                    className="grid grid-cols-1 items-center gap-4 px-5 py-4 md:grid-cols-12"
                  >
                    {/* Product Info */}
                    <div className="flex items-center gap-3 md:col-span-5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleItemSelection(item.productId)}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-blue-600"
                      />
                      <Link
                        to={`/products/${item.productId}`}
                        className="h-16 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100"
                      >
                        <ProductThumbnail
                          productId={item.productId}
                          item={item}
                          alt={title}
                          iconClassName="h-6 w-6"
                        />
                      </Link>
                      <Link
                        to={`/products/${item.productId}`}
                        className="line-clamp-2 text-sm font-medium text-slate-900 hover:text-blue-600"
                      >
                        {title}
                      </Link>
                    </div>

                    {/* Unit Price */}
                    <div className="text-sm font-medium text-slate-700 md:col-span-2 md:text-center">
                      {formatPrice(item.price)}
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center md:col-span-2 md:justify-center">
                      <div className="inline-flex items-center rounded border border-slate-300 bg-white">
                        <button
                          type="button"
                          disabled={isItemBusy}
                          onClick={() =>
                            void runAction(item.productId, () =>
                              decreaseQuantity(item.productId, 1)
                            )
                          }
                          aria-label="Giảm số lượng"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <input
                          key={`${item.productId}-${item.quantity}`}
                          type="number"
                          min={1}
                          defaultValue={item.quantity}
                          disabled={isItemBusy}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (
                              Number.isFinite(val) &&
                              val >= 1 &&
                              val !== item.quantity
                            ) {
                              void runAction(item.productId, () =>
                                updateQuantity(item.productId, val)
                              );
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          className="h-8 w-12 border-x border-slate-200 text-center text-xs font-semibold text-slate-900 focus:outline-none"
                        />

                        <button
                          type="button"
                          disabled={isItemBusy}
                          onClick={() =>
                            void runAction(item.productId, () =>
                              increaseQuantity(item.productId, 1)
                            )
                          }
                          aria-label="Tăng số lượng"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Subtotal */}
                    <div className="text-sm font-bold text-blue-600 md:col-span-2 md:text-right">
                      {formatPrice(lineTotal)}
                    </div>

                    {/* Delete */}
                    <div className="flex justify-end md:col-span-1 md:justify-center">
                      <button
                        type="button"
                        disabled={isItemBusy}
                        onClick={() =>
                          void runAction(item.productId, () =>
                            removeItem(item.productId)
                          )
                        }
                        aria-label="Xóa sản phẩm"
                        className="cursor-pointer rounded p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Bar */}
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-md">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-slate-300 accent-blue-600"
              />
              <span>Chọn tất cả ({allProductIds.length})</span>
            </label>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="text-right">
                <p className="text-xs text-slate-500">
                  Tổng thanh toán ({selectedTotalCount} sản phẩm):
                </p>
                <p className="text-xl font-extrabold text-blue-600">
                  {formatPrice(selectedTotalAmount)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="cursor-pointer rounded-md bg-slate-950 px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-600"
              >
                Mua hàng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
