import {
  AlertCircle,
  ArrowLeft,
  MapPin,
  Phone,
  RotateCcw,
  Store,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/axiosClient';
import { shopApi } from '../api/shopApi';
import { ProductGrid } from '../components/product/ProductGrid';
import type { Product } from '../types/product';
import type { Shop } from '../types/shop';
import { resolveShopStatus } from '../utils/shopStatus';

export function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    shopApi
      .getPublicShopById(id)
      .then((res) => {
        if (isCancelled) return;
        setShop(res.shop);
        setProducts(res.products);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setShop(null);
        setProducts([]);
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải thông tin cửa hàng.')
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

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-36 animate-pulse rounded-xl bg-white" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-md bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  const hasExplicitStatus = Boolean(
    shop &&
      (shop.status ||
        shop.shopStatus ||
        shop.approvalStatus ||
        shop.state ||
        shop.isApproved !== undefined ||
        shop.isapproved !== undefined ||
        shop.approved !== undefined ||
        shop.isActive !== undefined ||
        shop.active !== undefined)
  );

  const resolvedStatus = resolveShopStatus(shop);
  const isShopBlocked = Boolean(
    shop && hasExplicitStatus && resolvedStatus.category !== 'APPROVED'
  );

  if (errorMsg || !shop || isShopBlocked) {
    const approvedVal =
      shop?.isApproved ?? shop?.isapproved ?? shop?.approved;

    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          {isShopBlocked
            ? 'Cửa hàng hiện không hoạt động'
            : 'Không tìm thấy cửa hàng'}
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          {isShopBlocked
            ? `Cửa hàng "${shop?.shopName}" chưa được kích hoạt hoặc đang bị khóa.`
            : errorMsg || 'Cửa hàng không tồn tại hoặc hiện không hoạt động.'}
        </p>
        {isShopBlocked && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 font-semibold text-red-700">
              isApproved:{' '}
              {approvedVal !== undefined ? String(approvedVal) : 'false'}
            </span>
            {resolvedStatus.rawStatus && (
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-700">
                Trạng thái: {resolvedStatus.rawStatus}
              </span>
            )}
          </div>
        )}
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </button>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Shop Basic Info Banner */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="bg-gradient-to-r from-slate-950 via-blue-900 to-blue-700 p-6 text-white">
          <div className="flex flex-wrap items-center gap-5">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white bg-white/10">
              {shop.logoUrl ? (
                <img
                  src={shop.logoUrl}
                  alt={shop.shopName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-blue-600 text-white">
                  <Store className="h-9 w-9" />
                </div>
              )}
            </div>

            <div className="flex-1 space-y-1.5">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {shop.shopName}
              </h1>
              {shop.description && (
                <p className="max-w-2xl text-xs text-blue-100 sm:text-sm">
                  {shop.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-blue-100">
                {shop.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" />
                    {shop.phone}
                  </span>
                )}
                {shop.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {shop.address}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Products */}
      <section className="space-y-3">
        <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <h2 className="text-sm font-bold tracking-wide text-slate-950 uppercase">
            Sản phẩm của shop
          </h2>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </button>
        </div>

        <ProductGrid
          products={products}
          isLoading={false}
          onProductClick={(product) => navigate(`/products/${product.id}`)}
        />
      </section>
    </div>
  );
}
