import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { productApi } from '../api/productApi';
import { CategoryBar } from '../components/layout/CategoryBar';
import { ProductGrid } from '../components/product/ProductGrid';
import type {
  Product,
  ProductSortBy,
  SortDirection,
} from '../types/product';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const categoryId = searchParams.get('categoryId') ?? '';
  const keyword = searchParams.get('keyword') ?? '';
  const sortBy = (searchParams.get('sortBy') as ProductSortBy) || 'price';
  const sortDir = (searchParams.get('sortDir') as SortDirection) || 'asc';
  const page = Number(searchParams.get('page') ?? '0') || 0;

  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${categoryId}|${keyword}|${sortBy}|${sortDir}|${page}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    productApi
      .getProducts({
        categoryId: categoryId || undefined,
        keyword: keyword || undefined,
        sortBy,
        sortDir,
        page,
        size: 10,
      })
      .then((res) => {
        if (isCancelled) return;
        setProducts(res.content);
        setTotalPages(Math.max(1, res.totalPages));
        setError(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Đã xảy ra lỗi khi kết nối tới máy chủ.';
        setError(message);
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledKey(requestKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [categoryId, keyword, sortBy, sortDir, page, requestKey]);

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === '') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    });
    setSearchParams(next);
  };

  const handleSortBy = (nextSortBy: ProductSortBy) => {
    updateParams({ sortBy: nextSortBy, sortDir, page: '0' });
  };

  const handleSortDir = (nextSortDir: SortDirection) => {
    updateParams({ sortBy, sortDir: nextSortDir, page: '0' });
  };

  const hasActiveFilters = Boolean(categoryId || keyword);

  return (
    <div className="space-y-5">
      {/* Shopee-style Hero Banner (Blue - Black - White) */}
      <section className="overflow-hidden rounded-lg bg-gradient-to-r from-slate-950 via-blue-900 to-blue-600 p-6 text-white shadow-sm sm:p-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Mua sắm thông minh cùng BlueMarket
          </h1>
          
        </div>
      </section>

      {/* Shopee-style Category Section */}
      <CategoryBar />

      {/* Shopee-style Sort & Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Sắp xếp theo</span>
          </span>

          <button
            type="button"
            onClick={() => handleSortBy('price')}
            className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              sortBy === 'price'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            Giá
          </button>

          <button
            type="button"
            onClick={() => handleSortBy('soldQuantity')}
            className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              sortBy === 'soldQuantity'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            Bán chạy
          </button>

          <button
            type="button"
            onClick={() => handleSortBy('avgRating')}
            className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              sortBy === 'avgRating'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            Đánh giá
          </button>

          <span className="mx-1 hidden h-4 w-px bg-slate-200 sm:inline-block" />

          {/* Separate Sort Direction Buttons */}
          <button
            type="button"
            onClick={() => handleSortDir('asc')}
            className={`inline-flex items-center gap-1 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              sortDir === 'asc'
                ? 'bg-slate-950 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <ArrowUpNarrowWide className="h-3.5 w-3.5" />
            <span>Thấp → Cao</span>
          </button>

          <button
            type="button"
            onClick={() => handleSortDir('desc')}
            className={`inline-flex items-center gap-1 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              sortDir === 'desc'
                ? 'bg-slate-950 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <ArrowDownWideNarrow className="h-3.5 w-3.5" />
            <span>Cao → Thấp</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                updateParams({
                  categoryId: undefined,
                  keyword: undefined,
                  page: '0',
                })
              }
              className="inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Xóa lọc</span>
            </button>
          )}
        </div>
      </section>

      {/* Product Grid */}
      <ProductGrid
        products={products}
        isLoading={isLoading}
        error={error}
        onRetry={() => setReloadKey((k) => k + 1)}
        onProductClick={(product) => navigate(`/products/${product.id}`)}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => updateParams({ page: String(page - 1) })}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => updateParams({ page: String(idx) })}
              className={`h-9 min-w-9 rounded px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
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
            onClick={() => updateParams({ page: String(page + 1) })}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
