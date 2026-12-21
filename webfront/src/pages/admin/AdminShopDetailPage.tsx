import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Star,
  Store,
  User as UserIcon,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import type {
  AdminProduct,
  AdminProductSortBy,
  AdminShop,
} from '../../types/admin';
import { extractPrimaryImage } from '../../utils/productImage';
import { resolveShopStatus } from '../../utils/shopStatus';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function AdminShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as {
    shop?: AdminShop;
    fromStatus?: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'BANNED';
  } | null;
  const stateShop = locationState?.shop;

  const [shop, setShop] = useState<AdminShop | null>(stateShop ?? null);
  const [overrideStatus, setOverrideStatus] = useState<
    'PENDING' | 'ACTIVE' | 'REJECTED' | 'BANNED' | undefined
  >(locationState?.fromStatus);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);
  const [sortBy, setSortBy] = useState<AdminProductSortBy>('soldQuantity');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isActing, setIsActing] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [settledShopKey, setSettledShopKey] = useState<string>(
    stateShop ? `${id ?? ''}|0` : ''
  );
  const isLoadingShop = settledShopKey !== `${id ?? ''}|${reloadKey}`;

  const productsRequestKey = `${id ?? ''}|${sortBy}|${sortDir}|${keyword}|${page}`;
  const [settledProductsKey, setSettledProductsKey] = useState<string>('');
  const isLoadingProducts = settledProductsKey !== productsRequestKey;

  useEffect(() => {
    if (!id) return;
    const shopKey = `${id}|${reloadKey}`;
    if (stateShop && reloadKey === 0) {
      return;
    }

    let isCancelled = false;
    adminApi
      .getShopById(id)
      .then((data) => {
        if (isCancelled) return;
        setShop(data);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải thông tin cửa hàng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledShopKey(shopKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [id, reloadKey, stateShop]);

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    adminApi
      .getProducts({
        shopId: id,
        keyword,
        sortBy,
        sortDir,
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
          getApiErrorMessage(err, 'Không thể tải sản phẩm của cửa hàng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledProductsKey(productsRequestKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [id, keyword, sortBy, sortDir, page, productsRequestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const runShopAction = async (
    action: () => Promise<AdminShop>,
    nextStatus: 'ACTIVE' | 'REJECTED' | 'BANNED',
    successMsg: string,
    fallbackError: string
  ) => {
    try {
      setIsActing(true);
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await action();
      setShop((prev) => ({
        ...(prev ?? updated),
        ...updated,
        status: updated?.status ?? nextStatus,
      }));
      setOverrideStatus(nextStatus);
      setActionMsg(successMsg);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, fallbackError));
    } finally {
      setIsActing(false);
    }
  };

  const resolvedCategory = overrideStatus
    ? overrideStatus === 'ACTIVE'
      ? 'APPROVED'
      : overrideStatus === 'BANNED'
        ? 'LOCKED'
        : overrideStatus === 'REJECTED'
          ? 'REJECTED'
          : 'PENDING'
    : resolveShopStatus(shop).category;

  const isPending = resolvedCategory === 'PENDING';
  const isActive = resolvedCategory === 'APPROVED';
  const isBanned = resolvedCategory === 'LOCKED';
  const isRejected = resolvedCategory === 'REJECTED';

  return (
    <div className="space-y-4">
      <AdminNav activeTab="shops" />

      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>
        {id && (
          <span className="text-xs font-semibold text-slate-500">
            ID Shop: #{id}
          </span>
        )}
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

      {/* Shop Info Card */}
      {isLoadingShop && !shop ? (
        <div className="h-36 animate-pulse rounded-lg bg-white" />
      ) : shop ? (
        <section className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-blue-600 bg-slate-100">
              {shop.logoUrl ? (
                <img
                  src={shop.logoUrl}
                  alt={shop.shopName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-blue-600 text-white">
                  <Store className="h-8 w-8" />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-950">
                {shop.shopName}
              </h2>

              {shop.description && (
                <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
                  {shop.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                {(shop.ownerUsername || shop.sellerUsername || shop.ownerEmail) && (
                  <span className="inline-flex items-center gap-1">
                    <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Chủ shop:{' '}
                      <strong>
                        {shop.ownerUsername ||
                          shop.sellerUsername ||
                          shop.ownerEmail}
                      </strong>
                    </span>
                  </span>
                )}
                {shop.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {shop.phone}
                  </span>
                )}
                {shop.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {shop.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(isPending || isBanned || isRejected) && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runShopAction(
                    () => adminApi.approveShop(shop.id),
                    'ACTIVE',
                    `Đã ${isBanned ? 'mở khóa' : 'duyệt'} cửa hàng "${shop.shopName}".`,
                    'Không thể duyệt/mở khóa cửa hàng.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  {isBanned
                    ? 'Mở khóa'
                    : isRejected
                      ? 'Duyệt lại'
                      : 'Duyệt shop'}
                </span>
              </button>
            )}

            {isPending && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runShopAction(
                    () => adminApi.rejectShop(shop.id),
                    'REJECTED',
                    `Đã từ chối yêu cầu mở shop "${shop.shopName}".`,
                    'Không thể từ chối shop.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                <span>Từ chối</span>
              </button>
            )}

            {isActive && (
              <button
                type="button"
                disabled={isActing}
                onClick={() =>
                  void runShopAction(
                    () => adminApi.banShop(shop.id),
                    'BANNED',
                    `Đã khóa cửa hàng "${shop.shopName}".`,
                    'Không thể khóa shop.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
              >
                <Ban className="h-3.5 w-3.5" />
                <span>Khóa shop</span>
              </button>
            )}
          </div>
        </section>
      ) : null}

      {/* Shop Products Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-950 uppercase">
              Sản phẩm của shop
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => {
                setPage(0);
                setSortBy(e.target.value as AdminProductSortBy);
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="soldQuantity">Sắp xếp: Lượt bán</option>
              <option value="avgRating">Sắp xếp: Đánh giá</option>
              <option value="createdAt">Sắp xếp: Ngày tạo</option>
            </select>

            <select
              value={sortDir}
              onChange={(e) => {
                setPage(0);
                setSortDir(e.target.value as 'asc' | 'desc');
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="desc">Giảm dần</option>
              <option value="asc">Tăng dần</option>
            </select>

            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative w-48 sm:w-56">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm sản phẩm của shop..."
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
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
          <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
            <div className="col-span-5">Sản phẩm</div>
            <div className="col-span-2 text-right">Giá bán</div>
            <div className="col-span-3 text-center">Đã bán / Đánh giá</div>
            <div className="col-span-2 text-right">Thao tác</div>
          </div>

          {isLoadingProducts ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 animate-pulse rounded bg-slate-100"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Shop chưa có sản phẩm nào
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {products.map((product) => {
                const firstImg = extractPrimaryImage(product);
                const sold = product.soldQuantity ?? product.soldCount ?? 0;
                const rating =
                  product.avgRating ??
                  product.averageRating ??
                  product.rating ??
                  0;

                return (
                  <div
                    key={product.id}
                    className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-12"
                  >
                    <div className="flex items-center gap-3 md:col-span-5">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                        {firstImg ? (
                          <img
                            src={firstImg}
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
                          to={`/admin/products/${product.id}`}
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

                    <div className="text-sm font-bold text-blue-600 md:col-span-2 md:text-right">
                      {formatPrice(product.price)}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-600 md:col-span-3 md:justify-center">
                      <span>Đã bán: {sold}</span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                        <Star className="h-3.5 w-3.5 fill-blue-500 text-blue-500" />
                        {rating > 0 ? rating.toFixed(1) : '0.0'}
                      </span>
                    </div>

                    <div className="flex justify-end md:col-span-2">
                      <Link
                        to={`/admin/products/${product.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Chi tiết &amp; Đánh giá</span>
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
      </section>
    </div>
  );
}
