import type { Product } from './product';

export type ShopStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'APPROVED'
  | 'REJECTED'
  | 'LOCKED'
  | 'BANNED'
  | 'SUSPENDED'
  | string;

export interface Shop {
  id: number;
  shopName: string;
  description?: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  status?: ShopStatus;
  shopStatus?: ShopStatus;
  approvalStatus?: ShopStatus;
  state?: ShopStatus;
  isApproved?: boolean | ShopStatus;
  isapproved?: boolean | ShopStatus;
  is_approved?: boolean | ShopStatus;
  isActive?: boolean;
  active?: boolean;
  approved?: boolean | ShopStatus;
  rejectionReason?: string;
  reason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterShopPayload {
  shopName: string;
  description: string;
  logoUrl?: string;
  address: string;
  phone: string;
}

export interface UpdateShopPayload {
  shopName: string;
  description: string;
  address: string;
  phone: string;
}

export interface PublicShopDetail {
  shop: Shop;
  products: Product[];
}
