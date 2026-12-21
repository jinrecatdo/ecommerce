import type { OrderStatus } from './order';
import type { Shop } from './shop';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  name?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  role: string;
  isActive?: boolean;
  active?: boolean;
  createdAt?: string;
}

export interface AdminUserQueryParams {
  keyword?: string;
  role?: string;
  isActive?: '' | 'true' | 'false';
  page?: number;
  size?: number;
}

export interface AdminShopQueryParams {
  status?: '' | 'PENDING' | 'ACTIVE' | 'REJECTED' | 'BANNED';
  keyword?: string;
  page?: number;
  size?: number;
}

export type AdminShop = Shop & {
  ownerUsername?: string;
  ownerEmail?: string;
  sellerUsername?: string;
};

export type AdminProductSortBy = 'soldQuantity' | 'avgRating' | 'createdAt';

export interface AdminProductQueryParams {
  isActive?: '' | 'true' | 'false';
  categoryId?: string;
  shopId?: string;
  keyword?: string;
  sortBy?: AdminProductSortBy;
  sortDir?: 'asc' | 'desc';
  page?: number;
  size?: number;
}

export interface AdminProduct {
  id: number;
  name: string;
  description?: string;
  price: number;
  stockQuantity?: number;
  stock?: number;
  isActive?: boolean;
  active?: boolean;
  primaryImageUrl?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  images?: Array<string | { imageUrl?: string; url?: string; isPrimary?: boolean }>;
  categoryId?: number;
  categoryName?: string;
  shopId?: number;
  shopName?: string;
  soldQuantity?: number;
  soldCount?: number;
  avgRating?: number;
  averageRating?: number;
  rating?: number;
  createdAt?: string;
}

export interface AdminOrderQueryParams {
  status?: '' | OrderStatus;
  shopId?: string;
  userId?: string;
  orderCode?: string;
  page?: number;
  size?: number;
}
