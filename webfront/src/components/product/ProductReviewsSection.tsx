import {
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  Star,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../api/axiosClient';
import { reviewApi } from '../../api/reviewApi';
import type { ProductReviewsResponse } from '../../types/review';

interface ProductReviewsSectionProps {
  productId: number;
  canDelete?: boolean;
  onDeleteReview?: (reviewId: number) => Promise<void>;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ProductReviewsSection({
  productId,
  canDelete = false,
  onDeleteReview,
}: ProductReviewsSectionProps) {
  const [page, setPage] = useState<number>(0);
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(
    undefined
  );
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [data, setData] = useState<ProductReviewsResponse>({
    averageRating: 0,
    totalReviews: 0,
    content: [],
    totalPages: 1,
    page: 0,
    size: 10,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const requestKey = `${productId}|${page}|${ratingFilter ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    reviewApi
      .getProductReviews(productId, page, 10, ratingFilter)
      .then((res) => {
        if (isCancelled) return;
        setData(res);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải đánh giá sản phẩm.')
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
  }, [productId, page, ratingFilter, requestKey]);

  const handleDelete = async (reviewId: number) => {
    if (!onDeleteReview) return;
    try {
      setDeletingId(reviewId);
      setErrorMsg(null);
      await onDeleteReview(reviewId);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa đánh giá.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs md:p-6">
      <h2 className="mb-4 border-b border-slate-100 pb-2.5 text-sm font-bold tracking-wide text-slate-950 uppercase">
        Đánh giá sản phẩm
      </h2>

      {/* Shopee-style Rating Summary Box */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-md border border-blue-100 bg-blue-50/50 p-4">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-extrabold text-blue-600 sm:text-3xl">
              {data.averageRating > 0 ? data.averageRating.toFixed(1) : '0.0'}
              <span className="text-sm font-semibold text-slate-500"> / 5</span>
            </p>
            <div className="mt-1 flex items-center justify-center gap-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-4 w-4 ${
                    idx < Math.round(data.averageRating)
                      ? 'fill-blue-500 text-blue-500'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="h-10 w-px bg-blue-200" />

          <div className="text-xs text-slate-700">
            <p className="font-bold text-slate-900">
              {data.totalReviews} lượt đánh giá
            </p>
            <p className="mt-0.5 text-slate-500">
              Từ người mua đã hoàn thành đơn hàng
            </p>
          </div>
        </div>

        {/* Rating Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPage(0);
              setRatingFilter(undefined);
            }}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
              ratingFilter === undefined
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-600'
            }`}
          >
            Tất cả
          </button>
          {[5, 4, 3, 2, 1].map((starValue) => (
            <button
              key={starValue}
              type="button"
              onClick={() => {
                setPage(0);
                setRatingFilter(starValue);
              }}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                ratingFilter === starValue
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-600'
              }`}
            >
              <span>{starValue} Sao</span>
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <p className="mb-4 text-xs text-red-600">{errorMsg}</p>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-md bg-slate-100"
            />
          ))}
        </div>
      ) : data.content.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <MessageSquareText className="h-10 w-10 text-slate-300" />
          <p className="mt-2 text-xs font-semibold text-slate-700">
            Chưa có đánh giá nào cho sản phẩm này
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {data.content.map((review) => {
            const reviewerName =
              review.userFullName ||
              review.fullName ||
              review.reviewerName ||
              review.buyerName ||
              review.authorName ||
              review.user?.fullName ||
              review.user?.name ||
              review.user?.username ||
              review.username ||
              review.userName ||
              'Người mua';
            const avatar =
              review.userAvatarUrl || review.avatarUrl || review.user?.avatarUrl;

            return (
              <article key={review.id} className="flex gap-3 py-4">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={reviewerName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-600 text-white">
                      <UserIcon className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {reviewerName}
                    </span>
                    <div className="flex items-center gap-3">
                      {review.createdAt && (
                        <span className="text-[11px] text-slate-400">
                          {formatDate(review.createdAt)}
                        </span>
                      )}
                      {canDelete && onDeleteReview && (
                        <button
                          type="button"
                          disabled={deletingId === review.id}
                          onClick={() => void handleDelete(review.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>
                            {deletingId === review.id ? 'Đang xóa...' : 'Xóa'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < review.rating
                            ? 'fill-blue-500 text-blue-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>

                  {review.comment && (
                    <p className="whitespace-pre-line text-sm text-slate-700">
                      {review.comment}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: data.totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              className={`h-8 min-w-8 cursor-pointer rounded px-2 text-xs font-semibold transition-colors ${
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
            disabled={page >= data.totalPages - 1}
            onClick={() => setPage((p) => Math.min(data.totalPages - 1, p + 1))}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
