export interface SellerProductImage {
  id?: number;
  imageUrl?: string;
  url?: string;
  displayOrder?: number;
  sortOrder?: number;
  isPrimary?: boolean;
}

export interface SellerProduct {
  id: number;
  categoryId?: number;
  categoryName?: string;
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
  images?: Array<string | SellerProductImage>;
  rating?: number;
  soldCount?: number;
}

export interface SellerProductQueryParams {
  isActive?: '' | 'true' | 'false';
  keyword?: string;
  page?: number;
  size?: number;
}

export interface SellerProductPageResponse {
  content: SellerProduct[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface CreateSellerProductPayload {
  categoryId: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  primaryImage: File;
  secondaryImages?: File[];
}

export interface UpdateSellerProductPayload {
  categoryId: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
}
