import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShoppingBag,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import { ProductReviewsSection } from '../../components/product/ProductReviewsSection';
import type { AdminProduct } from '../../types/admin';
import { extractPrimaryImage } from '../../utils/productImage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function AdminProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState<boolean>(false);
  const [settledId, setSettledId] = useState<string>('');
  const isLoading = settledId !== (id ?? '');

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    adminApi
      .getProductById(id)
      .then((data) => {
        if (isCancelled) return;
        setProduct(data);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setProduct(null);
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải chi tiết sản phẩm.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledId(id);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [id]);

  const handleDeleteReview = async (reviewId: number) => {
    await adminApi.deleteReview(reviewId);
    setActionMsg(`Đã xóa đánh giá #${reviewId}.`);
  };

  const handleDeleteProduct = async () => {
    if (!product) return;
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa sản phẩm "${product.name}" không?`
      )
    ) {
      return;
    }

    try {
      setIsDeletingProduct(true);
      setErrorMsg(null);
      await adminApi.deleteProduct(product.id);
      navigate('/admin/products', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa sản phẩm.'));
    } finally {
      setIsDeletingProduct(false);
    }
  };

  const thumb = extractPrimaryImage(product);

  const sold = product?.soldQuantity ?? product?.soldCount ?? 0;
  const rating =
    product?.avgRating ?? product?.averageRating ?? product?.rating ?? 0;
  const stock = product?.stockQuantity ?? product?.stock ?? 0;
  const active = product?.isActive ?? product?.active ?? true;

  return (
    <div className="space-y-4">
      <AdminNav activeTab="products" />

      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>
        {product && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500">
              ID: #{product.id}
            </span>
            <button
              type="button"
              disabled={isDeletingProduct}
              onClick={() => void handleDeleteProduct()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                {isDeletingProduct ? 'Đang xóa...' : 'Xóa sản phẩm'}
              </span>
            </button>
          </div>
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

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-lg bg-white" />
      ) : product ? (
        <>
          <section className="grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-12">
            <div className="aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-100 md:col-span-4">
              {thumb ? (
                <img
                  src={thumb}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <ShoppingBag className="h-12 w-12" />
                </div>
              )}
            </div>

            <div className="space-y-3 md:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    active
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-slate-100 text-slate-600'
                  }`}
                >
                  {active ? 'Đang bán' : 'Đang ẩn'}
                </span>
                {product.categoryName && (
                  <span className="text-xs text-slate-500">
                    Danh mục: <strong>{product.categoryName}</strong>
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-slate-950">
                {product.name}
              </h2>

              <p className="text-2xl font-extrabold text-blue-600">
                {formatPrice(product.price)}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Star className="h-4 w-4 fill-blue-500 text-blue-500" />
                  {rating > 0 ? rating.toFixed(1) : '0.0'}
                </span>
                <span>Đã bán: {sold}</span>
                <span>Tồn kho: {stock}</span>
                {(product.shopName || product.shopId) && (
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <Store className="h-3.5 w-3.5 text-blue-600" />
                    {product.shopName || `Shop #${product.shopId}`}
                  </span>
                )}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <h3 className="mb-1 text-xs font-bold text-slate-900 uppercase">
                  Mô tả sản phẩm
                </h3>
                <p className="whitespace-pre-line text-sm text-slate-700">
                  {product.description || 'Chưa có mô tả.'}
                </p>
              </div>
            </div>
          </section>

          <ProductReviewsSection
            productId={product.id}
            canDelete
            onDeleteReview={handleDeleteReview}
          />
        </>
      ) : null}
    </div>
  );
}
