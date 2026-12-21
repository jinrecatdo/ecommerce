export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPING'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface OrderItem {
  id?: number;
  productId: number;
  productName?: string;
  name?: string;
  price: number;
  quantity: number;
  subtotal?: number;
  totalPrice?: number;
  imageUrl?: string;
  thumbnailUrl?: string;
  productImage?: string;
  rating?: number;
  reviewRating?: number;
  comment?: string;
  reviewComment?: string;
  review?: {
    id?: number;
    rating: number;
    comment?: string;
  };
}

export interface OrderShopPreview {
  shopId?: number;
  sellerId?: number;
  shopName?: string;
  sellerName?: string;
  items: OrderItem[];
  totalAmount: number;
  shippingFee?: number;
}

export interface OrderPreviewResponse {
  shops: OrderShopPreview[];
  grandTotal: number;
}

export interface OrderPreviewPayload {
  productIds: number[];
}

export interface CreateOrderPayload {
  productIds: number[];
  shippingAddress: string;
  receiverName: string;
  phone: string;
  paymentMethod: string;
  note?: string;
}

export interface Order {
  id: number;
  orderCode?: string;
  status: OrderStatus;
  shopId?: number;
  shopName?: string;
  sellerName?: string;
  receiverName?: string;
  phone?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  note?: string;
  totalAmount: number;
  createdAt?: string;
  createdDate?: string;
  updatedAt?: string;
  updatedDate?: string;
  modifiedAt?: string;
  completedAt?: string;
  completeAt?: string;
  finishedAt?: string;
  cancelledAt?: string;
  canceledAt?: string;
  cancelAt?: string;
  items: OrderItem[];
}

export interface OrderQueryParams {
  status?: OrderStatus | '';
  orderCode?: string;
  page?: number;
  size?: number;
}

export interface OrderPageResponse {
  content: Order[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}
