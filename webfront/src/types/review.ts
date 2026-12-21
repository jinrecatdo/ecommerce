export interface ReviewItem {
  id: number;
  orderId?: number;
  productId?: number;
  userId?: number;
  username?: string;
  userName?: string;
  fullName?: string;
  userFullName?: string;
  reviewerName?: string;
  buyerName?: string;
  authorName?: string;
  avatarUrl?: string;
  userAvatarUrl?: string;
  user?: {
    id?: number;
    username?: string;
    fullName?: string;
    name?: string;
    avatarUrl?: string;
  };
  rating: number;
  comment?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductReviewsResponse {
  averageRating: number;
  totalReviews: number;
  content: ReviewItem[];
  totalPages: number;
  page: number;
  size: number;
}

export interface SubmitReviewPayload {
  orderId: number;
  productId: number;
  rating: number;
  comment?: string;
}
