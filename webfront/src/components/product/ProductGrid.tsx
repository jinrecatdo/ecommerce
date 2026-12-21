import { PackageOpen, RotateCcw } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  error?: string | null;
  onRetry?: () => void;
  onProductClick?: (product: Product) => void;
}

export function ProductGrid({
  products,
  isLoading,
  error,
  onRetry,
  onProductClick,
}: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-md border border-slate-200 bg-white p-2.5"
          >
            <div className="aspect-square w-full animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-3.5 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="mt-1.5 h-3.5 w-3/5 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-14 text-center">
        <p className="text-sm font-semibold text-slate-900">
          Không thể tải danh sách sản phẩm
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-500">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Thử lại</span>
          </button>
        )}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
        <PackageOpen className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Không tìm thấy sản phẩm phù hợp
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Hãy thử đổi từ khóa tìm kiếm hoặc bỏ bớt bộ lọc nhé.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={onProductClick}
        />
      ))}
    </div>
  );
}
