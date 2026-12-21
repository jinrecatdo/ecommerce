export interface Category {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  iconUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
  active?: boolean;
}

export interface AdminCategoryQueryParams {
  isActive?: '' | 'true' | 'false';
  keyword?: string;
}

export interface CreateCategoryPayload {
  name: string;
  iconUrl?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface UpdateCategoryPayload {
  name: string;
  sortOrder: number;
  isActive: boolean;
}
