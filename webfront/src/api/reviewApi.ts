import axiosClient from './axiosClient';
import type {
  ProductReviewsResponse,
  ReviewItem,
  SubmitReviewPayload,
} from '../types/review';

interface RawReviewsPage {
  averageRating?: number;
  avgRating?: number;
  rating?: number;
  totalReviews?: number;
  totalElements?: number;
  totalPages?: number;
  number?: number;
  page?: number;
  size?: number;
  content?: ReviewItem[];
  reviews?:
    | ReviewItem[]
    | {
        content?: ReviewItem[];
        totalElements?: number;
        totalPages?: number;
        number?: number;
        size?: number;
      };
  data?: RawReviewsPage | ReviewItem[];
}

function unwrap<T>(res: unknown): T {
  if (
    res &&
    typeof res === 'object' &&
    'data' in res &&
    (res as { data?: T }).data !== undefined
  ) {
    return (res as { data: T }).data;
  }
  return res as T;
}

export const reviewApi = {
  async getProductReviews(
    productId: string | number,
    page = 0,
    size = 10,
    rating?: number
  ): Promise<ProductReviewsResponse> {
    const params: Record<string, number> = { page, size };
    if (rating !== undefined && rating >= 1 && rating <= 5) {
      params.rating = rating;
    }

    const raw = (await axiosClient.get(`/api/products/${productId}/reviews`, {
      params,
    })) as unknown as RawReviewsPage | ReviewItem[];

    const source =
      raw && !Array.isArray(raw) && raw.data && !Array.isArray(raw.data)
        ? raw.data
        : raw;

    if (Array.isArray(source)) {
      const avg =
        source.length > 0
          ? source.reduce((s, r) => s + r.rating, 0) / source.length
          : 0;
      return {
        averageRating: avg,
        totalReviews: source.length,
        content: source,
        totalPages: 1,
        page,
        size,
      };
    }

    const nestedReviews =
      source.reviews && !Array.isArray(source.reviews) ? source.reviews : null;

    const content = Array.isArray(source.content)
      ? source.content
      : Array.isArray(source.reviews)
        ? source.reviews
        : Array.isArray(nestedReviews?.content)
          ? nestedReviews.content
          : Array.isArray(raw && !Array.isArray(raw) ? raw.data : null)
            ? ((raw as RawReviewsPage).data as ReviewItem[])
            : [];

    const totalReviews =
      source.totalReviews ??
      nestedReviews?.totalElements ??
      source.totalElements ??
      content.length;

    const averageRating =
      source.averageRating ?? source.avgRating ?? source.rating ?? 0;

    return {
      averageRating,
      totalReviews,
      content,
      totalPages:
        nestedReviews?.totalPages ?? source.totalPages ?? 1,
      page: nestedReviews?.number ?? source.number ?? source.page ?? page,
      size: nestedReviews?.size ?? source.size ?? size,
    };
  },

  async submitReview(payload: SubmitReviewPayload): Promise<ReviewItem> {
    const res = await axiosClient.post('/api/reviews', {
      orderId: payload.orderId,
      productId: payload.productId,
      rating: payload.rating,
      ...(payload.comment?.trim() ? { comment: payload.comment.trim() } : {}),
    });
    return unwrap<ReviewItem>(res);
  },
};
