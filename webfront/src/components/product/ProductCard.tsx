import { MapPin, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../../types/product';
import { extractPrimaryImage } from '../../utils/productImage';

interface ProductCardProps {
  product: Product;
  onClick?: (product: Product) => void;
}

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

function formatSoldCount(count?: number): string {
  if (!count || count <= 0) return '';
  if (count >= 1000) {
    return `Đã bán ${(count / 1000).toFixed(1).replace('.0', '')}k`;
  }
  return `Đã bán ${count}`;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const imageSrc = extractPrimaryImage(product);
  const rating =
    product.avgRating ?? product.rating ?? product.averageRating ?? 0;
  const sold = product.soldQuantity ?? product.soldCount ?? product.sold ?? 0;
  const soldLabel = formatSoldCount(sold);
  const discount =
    product.discountPercent ??
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0);

  return (
    <article
      onClick={() => onClick?.(product)}
      className="group flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-600 hover:shadow-md cursor-pointer"
    >
      {/* Thumbnail */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        {imageSrc && !imgError ? (
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400">
            <ShoppingBag className="h-10 w-10 stroke-[1.5]" />
            <span className="text-[11px]">Không có ảnh</span>
          </div>
        )}

        {/* Top-left Mall badge */}
        {product.isMall && (
          <span className="absolute top-2 left-0 rounded-r bg-slate-950 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs">
            Mall
          </span>
        )}

        {/* Top-right discount */}
        {discount > 0 && (
          <span className="absolute top-0 right-0 bg-slate-950/90 px-1.5 py-1 text-center text-[11px] font-bold leading-none text-white">
            <span className="block text-blue-400">-{discount}%</span>
            <span className="text-[9px] font-medium uppercase">Giảm</span>
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-2.5">
        <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-medium leading-snug text-slate-900 group-hover:text-blue-700">
          {product.name}
        </h3>

        <div className="mt-2 space-y-1.5">
          {/* Price row */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-blue-600">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-slate-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Rating & Sold */}
          <div className="flex items-center justify-between text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-0.5 font-medium text-slate-800">
              <Star
                className={`h-3 w-3 ${
                  rating > 0
                    ? 'fill-blue-500 text-blue-500'
                    : 'text-slate-300'
                }`}
              />
              <span>{Number(rating).toFixed(1)}</span>
            </span>
            {soldLabel && (
              <span className="text-slate-500">{soldLabel}</span>
            )}
          </div>

          {/* Location / Category */}
          {(product.location || product.categoryName) && (
            <div className="flex items-center gap-1 truncate pt-0.5 text-[10px] text-slate-400">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {product.location || product.categoryName}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
