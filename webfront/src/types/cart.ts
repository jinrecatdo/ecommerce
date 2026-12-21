export interface CartItem {
  id?: number;
  productId: number;
  productName?: string;
  name?: string;
  price: number;
  quantity: number;
  subtotal?: number;
  imageUrl?: string;
  thumbnailUrl?: string;
  productImage?: string;
  stock?: number;
}

export interface Cart {
  id?: number;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
}

export interface AddCartItemPayload {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}
