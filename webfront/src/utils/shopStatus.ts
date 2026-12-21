import type { Shop } from '../types/shop';

export type ResolvedShopCategory =
  | 'APPROVED'
  | 'PENDING'
  | 'REJECTED'
  | 'LOCKED';

export interface ResolvedShopStatus {
  rawStatus: string;
  category: ResolvedShopCategory;
}

export function resolveShopStatus(
  shop: Shop | null | undefined,
  userRole?: string
): ResolvedShopStatus {
  if (!shop) {
    return { rawStatus: '', category: 'PENDING' };
  }

  const rawApproved =
    shop.isApproved ?? shop.isapproved ?? shop.is_approved ?? shop.approved;

  const stringStatus = (
    typeof rawApproved === 'string'
      ? rawApproved
      : shop.status || shop.shopStatus || shop.approvalStatus || shop.state || ''
  )
    .toString()
    .trim();

  const upper = stringStatus.toUpperCase();

  if (
    upper === 'LOCKED' ||
    upper === 'BANNED' ||
    upper === 'BAN' ||
    upper === 'SUSPENDED' ||
    upper === 'INACTIVE' ||
    upper === 'BLOCKED' ||
    upper === 'DISABLED' ||
    shop.isActive === false ||
    shop.active === false
  ) {
    return { rawStatus: stringStatus || 'BANNED', category: 'LOCKED' };
  }

  if (upper === 'REJECTED' || upper === 'REJECT' || upper === 'DENIED' || upper === 'DECLINED') {
    return { rawStatus: stringStatus || 'REJECTED', category: 'REJECTED' };
  }

  if (
    rawApproved === true ||
    upper === 'TRUE' ||
    upper === 'ACTIVE' ||
    upper === 'APPROVED' ||
    upper === 'OPEN' ||
    upper === 'ENABLED' ||
    upper === 'VERIFIED'
  ) {
    return { rawStatus: stringStatus || 'ACTIVE', category: 'APPROVED' };
  }

  if (
    rawApproved === false ||
    upper === 'FALSE' ||
    upper === 'PENDING' ||
    upper === 'WAITING' ||
    upper === 'PENDING_APPROVAL'
  ) {
    return { rawStatus: stringStatus || 'PENDING', category: 'PENDING' };
  }

  if (!stringStatus) {
    if (shop.isActive === true || shop.active === true) {
      return { rawStatus: 'ACTIVE', category: 'APPROVED' };
    }
    if ((userRole || '').toUpperCase().includes('SELLER')) {
      return { rawStatus: 'ACTIVE', category: 'APPROVED' };
    }
  }

  return { rawStatus: stringStatus || 'PENDING', category: 'PENDING' };
}
