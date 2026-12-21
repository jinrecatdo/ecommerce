import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Search,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { categoryApi } from '../../api/categoryApi';
import { AdminNav } from '../../components/admin/AdminNav';
import type { AdminProduct, AdminProductSortBy } from '../../types/admin';
import type { Category } from '../../types/category';
import { extractPrimaryImage } from '../../utils/productImage';

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);

  const [categoryId, setCategoryId] = useState<string>('');
  const [sortBy, setSortBy] = useState<AdminProductSortBy>('soldQuantity');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const requestKey = `${categoryId}|${sortBy}|${sortDir}|${keyword}|${page}`;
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

    adminApi
      .getProducts({
        categoryId,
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
          getApiErrorMessage(err, 'Không thể tải danh sách sản phẩm.')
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
  }, [categoryId, sortBy, sortDir, keyword, page, requestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  return (
    <div className="space-y-4">
      <AdminNav activeTab="products" />

      {/* Filters & Sorting */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryId}
            onChange={(e) => {
              setPage(0);
              setCategoryId(e.target.value);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>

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
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-56">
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

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
          <div className="col-span-4">Sản phẩm</div>
          <div className="col-span-2 text-right">Giá bán</div>
          <div className="col-span-2 text-center">Đã bán / Sao</div>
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
            <Package className="h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Không tìm thấy sản phẩm nào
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
              const active = product.isActive ?? product.active ?? true;

              return (
                <div
                  key={product.id}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-12"
                >
                  <div className="flex items-center gap-3 md:col-span-4">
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
                      <p className="text-[11px] text-slate-400">
                        {product.shopName
                          ? `Shop: ${product.shopName}`
                          : product.shopId
                            ? `Shop #${product.shopId}`
                            : ''}
                        {product.categoryName ? ` • ${product.categoryName}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-sm font-bold text-blue-600 md:col-span-2 md:text-right">
                    {formatPrice(product.price)}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-600 md:col-span-2 md:justify-center">
                    <span>Đã bán: {sold}</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                      <Star className="h-3.5 w-3.5 fill-blue-500 text-blue-500" />
                      {rating > 0 ? rating.toFixed(1) : '0.0'}
                    </span>
                  </div>

                  <div className="md:col-span-2 md:text-center">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-slate-300 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {active ? 'Đang bán' : 'Đang ẩn'}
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
    </div>
  );
}
