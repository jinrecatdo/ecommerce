export type ProductSortBy = 'price' | 'soldQuantity' | 'avgRating';
export type SortDirection = 'asc' | 'desc';

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  imageUrl?: string;
  primaryImageUrl?: string;
  thumbnailUrl?: string;
  images?: Array<
    | string
    | {
        id?: number;
        imageUrl?: string;
        url?: string;
        isPrimary?: boolean;
        displayOrder?: number;
        sortOrder?: number;
      }
  >;
  rating?: number;
  avgRating?: number;
  averageRating?: number;
  reviewCount?: number;
  soldQuantity?: number;
  soldCount?: number;
  sold?: number;
  stock?: number;
  location?: string;
  shopId?: number;
  shopName?: string;
  shop?: {
    id?: number;
    shopName?: string;
    logoUrl?: string;
  };
  categoryId?: number;
  categoryName?: string;
  isMall?: boolean;
}

export interface ProductQueryParams {
  categoryId?: number | string;
  keyword?: string;
  minRating?: number | string;
  sortBy?: ProductSortBy;
  sortDir?: SortDirection;
  page?: number;
  size?: number;
}

export interface ProductPageResponse {
  content: Product[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}
