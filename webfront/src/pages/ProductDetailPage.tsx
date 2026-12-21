import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/axiosClient';
import { productApi } from '../api/productApi';
import { ProductReviewsSection } from '../components/product/ProductReviewsSection';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import type { Product } from '../types/product';
import {
  extractPrimaryImage,
  extractProductGallery,
} from '../utils/productImage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [isAddingToCart, setIsAddingToCart] = useState<boolean>(false);
  const [cartFeedback, setCartFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    productApi
      .getProductById(id)
      .then((data) => {
        if (isCancelled) return;
        setProduct(data);
        setError(null);
        setSelectedImage(extractPrimaryImage(data));
      })
      .catch((err) => {
        if (isCancelled) return;
        setProduct(null);
        setError(
          getApiErrorMessage(err, 'Không thể tải thông tin chi tiết sản phẩm.')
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
      <div className="space-y-4">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-6 md:grid-cols-12">
          <div className="aspect-square animate-pulse rounded-md bg-slate-200 md:col-span-5" />
          <div className="space-y-4 md:col-span-7">
            <div className="h-7 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-14 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-1/2 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
        <ShoppingBag className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Không tìm thấy sản phẩm
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          {error || 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.'}
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Về trang chủ</span>
          </Link>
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

  const gallery = extractProductGallery(product);

  const rating =
    product.avgRating ?? product.rating ?? product.averageRating ?? 0;
  const sold = product.soldQuantity ?? product.soldCount ?? product.sold ?? 0;
  const discount =
    product.discountPercent ??
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0);

  const handleAddToCart = async (goToCart = false) => {
    if (!product) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    try {
      setIsAddingToCart(true);
      setCartFeedback(null);
      await addToCart(product.id, quantity);
      if (goToCart) {
        navigate('/checkout', { state: { productIds: [product.id] } });
      } else {
        setCartFeedback({
          type: 'success',
          text: 'Đã thêm sản phẩm vào giỏ hàng!',
        });
      }
    } catch (err) {
      setCartFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể thêm sản phẩm vào giỏ hàng.'),
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="font-medium text-blue-600 hover:underline">
          Trang chủ
        </Link>
        <span>/</span>
        {product.categoryName && (
          <>
            <span>{product.categoryName}</span>
            <span>/</span>
          </>
        )}
        <span className="truncate font-medium text-slate-800">
          {product.name}
        </span>
      </nav>

      {/* Main Product Card */}
      <section className="grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-5 shadow-xs md:grid-cols-12 md:p-6">
        {/* Left: Images */}
        <div className="space-y-3 md:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-md border border-slate-200 bg-slate-100">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                <ShoppingBag className="h-14 w-14 stroke-[1.4]" />
                <span className="text-xs">Chưa có hình ảnh</span>
              </div>
            )}

            {product.isMall && (
              <span className="absolute top-3 left-0 rounded-r bg-slate-950 px-2.5 py-1 text-xs font-bold text-white">
                BlueMarket Mall
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all ${
                    selectedImage === img
                      ? 'border-blue-600'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="flex flex-col justify-between space-y-5 md:col-span-7">
          <div className="space-y-4">
            <h1 className="text-xl font-bold leading-snug text-slate-950 sm:text-2xl">
              {product.name}
            </h1>

            {/* Rating & Sold */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-blue-600 underline">
                  {Number(rating).toFixed(1)}
                </span>
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < Math.round(rating)
                          ? 'fill-blue-500 text-blue-500'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {product.reviewCount !== undefined && (
                <>
                  <span className="h-3.5 w-px bg-slate-300" />
                  <span>
                    <strong className="text-slate-900">
                      {product.reviewCount}
                    </strong>{' '}
                    Đánh giá
                  </span>
                </>
              )}

              <span className="h-3.5 w-px bg-slate-300" />
              <span>
                <strong className="text-slate-900">{sold}</strong> Đã bán
              </span>
            </div>

            {/* Price Box */}
            <div className="flex flex-wrap items-center gap-3 rounded-md bg-slate-50 px-4 py-3.5 border border-slate-100">
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-slate-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-2xl font-extrabold text-blue-600 sm:text-3xl">
                {formatPrice(product.price)}
              </span>
              {discount > 0 && (
                <span className="rounded bg-slate-950 px-2 py-0.5 text-xs font-bold text-white">
                  -{discount}% GIẢM
                </span>
              )}
            </div>

            {/* Shipping & Guarantees */}
            <div className="space-y-2.5 border-y border-slate-100 py-4 text-xs text-slate-700">
              
              {((product.shopName || product.shop?.shopName) || product.location) && (
                <div className="flex flex-wrap items-center gap-4 pt-1 text-slate-600">
                  {(product.shopName || product.shop?.shopName) && (() => {
                    const displayShopName =
                      product.shopName || product.shop?.shopName || '';
                    const targetShopId = product.shopId ?? product.shop?.id;

                    if (isAuthenticated && targetShopId) {
                      return (
                        <button
                          type="button"
                          onClick={() => navigate(`/shops/${targetShopId}`)}
                          className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-blue-700 hover:underline"
                        >
                          <Store className="h-4 w-4 text-blue-600" />
                          <span>{displayShopName}</span>
                        </button>
                      );
                    }

                    return (
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                        <Store className="h-4 w-4 text-slate-500" />
                        <span>{displayShopName}</span>
                      </span>
                    );
                  })()}
                  {product.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {product.location}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Quantity Picker */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-600">
                Số lượng
              </span>
              <div className="inline-flex items-center rounded border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 hover:bg-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Cart Feedback */}
          {cartFeedback && (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
                cartFeedback.type === 'success'
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {cartFeedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{cartFeedback.text}</span>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={isAddingToCart}
              onClick={() => void handleAddToCart(false)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-blue-600 bg-blue-50 px-5 py-3 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>
                {isAddingToCart ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
              </span>
            </button>
            <button
              type="button"
              disabled={isAddingToCart}
              onClick={() => void handleAddToCart(true)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-600 disabled:opacity-60"
            >
              Mua ngay
            </button>
          </div>
        </div>
      </section>

      {/* Product Description */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs md:p-6">
        <h2 className="mb-3 border-b border-slate-100 pb-2.5 text-sm font-bold tracking-wide text-slate-950 uppercase">
          Mô tả sản phẩm
        </h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {product.description ||
            'Chưa có mô tả chi tiết cho sản phẩm này.'}
        </p>
      </section>

      {/* Product Reviews */}
      <ProductReviewsSection productId={product.id} />
    </div>
  );
}
