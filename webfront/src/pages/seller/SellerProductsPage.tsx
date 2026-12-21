import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Edit3,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/axiosClient';
import { categoryApi } from '../../api/categoryApi';
import { sellerProductApi } from '../../api/sellerProductApi';
import { CreateProductModal } from '../../components/seller/CreateProductModal';
import type { Category } from '../../types/category';
import type { SellerProduct } from '../../types/sellerProduct';
import { extractPrimaryImage } from '../../utils/productImage';

export function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);
  const [isActiveFilter, setIsActiveFilter] = useState<'true' | 'false'>(
    'true'
  );
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<number | null>(null);

  const requestKey = `${isActiveFilter}|${keyword}|${page}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    categoryApi
      .getActiveCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let isCancelled = false;

    sellerProductApi
      .getProducts({
        isActive: isActiveFilter,
        keyword,
        page,
        size: 10,
      })
      .then((res) => {
        if (isCancelled) return;
        setProducts(res.content);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải danh sách sản phẩm của shop.')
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
  }, [isActiveFilter, keyword, page, requestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const handleToggleStatus = async (product: SellerProduct) => {
    const currentStatus = product.isActive ?? product.active ?? true;
    try {
      setBusyProductId(product.id);
      setErrorMsg(null);
      setActionMsg(null);
      await sellerProductApi.updateStatus(product.id, !currentStatus);
      setActionMsg(
        `Đã chuyển trạng thái "${product.name}" sang ${!currentStatus ? 'Đang bán' : 'Đang ẩn'}.`
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể đổi trạng thái sản phẩm.'));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleUpdateStock = async (product: SellerProduct, nextStock: number) => {
    if (!Number.isFinite(nextStock) || nextStock < 0) return;
    const currentStock = product.stockQuantity ?? product.stock ?? 0;
    if (nextStock === currentStock) return;

    try {
      setBusyProductId(product.id);
      setErrorMsg(null);
      setActionMsg(null);
      await sellerProductApi.updateStock(product.id, nextStock);
      setActionMsg(`Đã cập nhật tồn kho "${product.name}" thành ${nextStock}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể cập nhật tồn kho.'));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleUpdatePrice = async (product: SellerProduct, nextPrice: number) => {
    if (!Number.isFinite(nextPrice) || nextPrice < 1000) return;
    if (nextPrice === product.price) return;

    try {
      setBusyProductId(product.id);
      setErrorMsg(null);
      setActionMsg(null);
      await sellerProductApi.updateProduct(product.id, {
        categoryId: product.categoryId ?? 1,
        name: product.name,
        description: product.description ?? '',
        price: nextPrice,
        stockQuantity: product.stockQuantity ?? product.stock ?? 0,
        isActive: product.isActive ?? product.active ?? true,
      });
      setActionMsg(
        `Đã cập nhật giá bán "${product.name}" thành ${new Intl.NumberFormat('vi-VN').format(nextPrice)}₫.`
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể cập nhật giá bán.'));
    } finally {
      setBusyProductId(null);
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

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm sản phẩm mới</span>
          </button>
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
            className="inline-flex items-center gap-1.5 border-b-2 border-blue-600 px-4 py-3 text-xs font-bold text-blue-600"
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

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: 'true' as const, label: 'Đang bán' },
            { value: 'false' as const, label: 'Đang ẩn' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setPage(0);
                setIsActiveFilter(tab.value);
              }}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActiveFilter === tab.value
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên sản phẩm..."
              className="w-full rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Tìm
          </button>
        </form>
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

      {/* Product Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
          <div className="col-span-4">Sản phẩm</div>
          <div className="col-span-2 text-right">Giá bán</div>
          <div className="col-span-2 text-center">Tồn kho</div>
          <div className="col-span-2 text-center">Trạng thái</div>
          <div className="col-span-2 text-right">Thao tác</div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <ShoppingBag className="h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Shop chưa có sản phẩm nào
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Nhấn &quot;Thêm sản phẩm mới&quot; để bắt đầu đăng bán.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {products.map((product) => {
              const thumb = extractPrimaryImage(product);

              const stockVal = product.stockQuantity ?? product.stock ?? 0;
              const isActive = product.isActive ?? product.active ?? true;
              const isBusy = busyProductId === product.id;

              return (
                <div
                  key={product.id}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-12"
                >
                  {/* Name & Image */}
                  <div className="flex items-center gap-3 md:col-span-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link
                        to={`/seller/products/${product.id}`}
                        className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600"
                      >
                        {product.name}
                      </Link>
                      {product.categoryName && (
                        <p className="text-[11px] text-slate-400">
                          {product.categoryName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Inline Price */}
                  <div className="flex items-center md:col-span-2 md:justify-end">
                    <div className="inline-flex items-center rounded border border-slate-300 bg-white pr-2 focus-within:border-blue-600">
                      <input
                        key={`${product.id}-price-${product.price}`}
                        type="text"
                        inputMode="numeric"
                        defaultValue={String(product.price)}
                        disabled={isBusy}
                        title="Nhập giá mới rồi nhấn Enter hoặc click ra ngoài"
                        onBlur={(e) => {
                          const parsed = Number(
                            e.target.value.replace(/\D/g, '')
                          );
                          void handleUpdatePrice(product, parsed);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="w-24 px-2 py-1 text-right text-xs font-bold text-blue-600 focus:outline-none"
                      />
                      <span className="text-xs font-bold text-blue-600">₫</span>
                    </div>
                  </div>

                  {/* Inline Stock */}
                  <div className="flex items-center md:col-span-2 md:justify-center">
                    <input
                      key={`${product.id}-${stockVal}`}
                      type="number"
                      min={0}
                      defaultValue={stockVal}
                      disabled={isBusy}
                      title="Nhập số lượng mới rồi nhấn Enter hoặc click ra ngoài"
                      onBlur={(e) =>
                        void handleUpdateStock(product, Number(e.target.value))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          (e.target as HTMLInputElement).blur();
                        }
                      }}
                      className="w-20 rounded border border-slate-300 px-2 py-1 text-center text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  {/* Status Toggle */}
                  <div className="flex items-center md:col-span-2 md:justify-center">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(product)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        isActive
                          ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                          : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {isActive ? 'Đang bán' : 'Đang ẩn'}
                    </button>
                  </div>

                  {/* Edit Link */}
                  <div className="flex justify-end md:col-span-2">
                    <Link
                      to={`/seller/products/${product.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Chi tiết &amp; Ảnh</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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

      {showCreateModal && (
        <CreateProductModal
          categories={categories}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            setActionMsg('Đã thêm sản phẩm mới thành công!');
            setReloadKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
