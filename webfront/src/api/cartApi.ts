import axiosClient from './axiosClient';
import type {
  AddCartItemPayload,
  Cart,
  CartItem,
  UpdateCartItemPayload,
} from '../types/cart';

interface RawCart {
  id?: number;
  items?: CartItem[];
  cartItems?: CartItem[];
  totalAmount?: number;
  totalPrice?: number;
  totalItems?: number;
  totalQuantity?: number;
}

interface WrappedCart {
  data?: RawCart | CartItem[];
}

function normalizeCart(raw: RawCart | CartItem[] | WrappedCart): Cart {
  const unwrapped =
    raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined
      ? raw.data
      : (raw as RawCart | CartItem[]);

  const items: CartItem[] = Array.isArray(unwrapped)
    ? unwrapped
    : Array.isArray(unwrapped?.items)
      ? unwrapped.items
      : Array.isArray(unwrapped?.cartItems)
        ? unwrapped.cartItems
        : [];

  const computedTotalAmount = items.reduce(
    (sum, item) => sum + (item.subtotal ?? item.price * item.quantity),
    0
  );
  const computedTotalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (Array.isArray(unwrapped)) {
    return {
      items,
      totalAmount: computedTotalAmount,
      totalItems: computedTotalItems,
    };
  }

  return {
    id: unwrapped?.id,
    items,
    totalAmount:
      unwrapped?.totalAmount ?? unwrapped?.totalPrice ?? computedTotalAmount,
    totalItems:
      unwrapped?.totalItems ?? unwrapped?.totalQuantity ?? computedTotalItems,
  };
}

export const cartApi = {
  async getCart(): Promise<Cart> {
    const res = (await axiosClient.get('/api/cart')) as unknown as
      | RawCart
      | CartItem[]
      | WrappedCart;
    return normalizeCart(res);
  },

  async addItem(payload: AddCartItemPayload): Promise<Cart> {
    const res = (await axiosClient.post(
      '/api/cart/items',
      payload
    )) as unknown as RawCart | CartItem[] | WrappedCart;
    return normalizeCart(res);
  },

  async updateItemQuantity(
    productId: number,
    payload: UpdateCartItemPayload
  ): Promise<Cart> {
    const res = (await axiosClient.put(
      `/api/cart/items/${productId}`,
      payload
    )) as unknown as RawCart | CartItem[] | WrappedCart;
    return normalizeCart(res);
  },

  async increaseItem(productId: number, amount = 1): Promise<Cart> {
    const res = (await axiosClient.patch(
      `/api/cart/items/${productId}/increase`,
      null,
      { params: { amount } }
    )) as unknown as RawCart | CartItem[] | WrappedCart;
    return normalizeCart(res);
  },

  async decreaseItem(productId: number, amount = 1): Promise<Cart> {
    const res = (await axiosClient.patch(
      `/api/cart/items/${productId}/decrease`,
      null,
      { params: { amount } }
    )) as unknown as RawCart | CartItem[] | WrappedCart;
    return normalizeCart(res);
  },

  async removeItem(productId: number): Promise<Cart> {
    const res = (await axiosClient.delete(
      `/api/cart/items/${productId}`
    )) as unknown as RawCart | CartItem[] | WrappedCart;
    return normalizeCart(res);
  },

  async clearCart(): Promise<Cart> {
    const res = (await axiosClient.delete('/api/cart')) as unknown as
      | RawCart
      | CartItem[]
      | WrappedCart;
    return normalizeCart(res);
  },
};
