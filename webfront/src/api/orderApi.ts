import axiosClient from './axiosClient';
import type {
  CreateOrderPayload,
  Order,
  OrderItem,
  OrderPageResponse,
  OrderPreviewPayload,
  OrderPreviewResponse,
  OrderQueryParams,
  OrderShopPreview,
} from '../types/order';

interface RawShopPreview {
  shopId?: number;
  sellerId?: number;
  shopName?: string;
  sellerName?: string;
  items?: OrderItem[];
  orderItems?: OrderItem[];
  totalAmount?: number;
  totalPrice?: number;
  subtotal?: number;
  shippingFee?: number;
}

interface RawPreview {
  shops?: RawShopPreview[];
  shopOrders?: RawShopPreview[];
  orders?: RawShopPreview[];
  grandTotal?: number;
  totalAmount?: number;
  totalPrice?: number;
}

interface RawOrder extends Omit<Order, 'items' | 'totalAmount'> {
  items?: OrderItem[];
  orderItems?: OrderItem[];
  totalAmount?: number;
  totalPrice?: number;
}

interface RawOrderPage {
  content?: RawOrder[];
  data?: RawOrder[] | { content?: RawOrder[]; totalElements?: number; totalPages?: number; number?: number; size?: number };
  totalElements?: number;
  totalPages?: number;
  number?: number;
  page?: number;
  size?: number;
}

function unwrapData<T>(res: unknown): T {
  if (res && typeof res === 'object' && 'data' in res && (res as { data?: T }).data !== undefined) {
    return (res as { data: T }).data;
  }
  return res as T;
}

function normalizeOrder(raw: RawOrder): Order {
  const items = Array.isArray(raw.items)
    ? raw.items
    : Array.isArray(raw.orderItems)
      ? raw.orderItems
      : [];

  const computedTotal = items.reduce(
    (sum, item) => sum + (item.subtotal ?? item.totalPrice ?? item.price * item.quantity),
    0
  );

  return {
    ...raw,
    items,
    totalAmount: raw.totalAmount ?? raw.totalPrice ?? computedTotal,
  };
}

function normalizePreview(raw: RawPreview | RawShopPreview[]): OrderPreviewResponse {
  const rawShops = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.shops)
      ? raw.shops
      : Array.isArray(raw?.shopOrders)
        ? raw.shopOrders
        : Array.isArray(raw?.orders)
          ? raw.orders
          : [];

  const shops: OrderShopPreview[] = rawShops.map((shop) => {
    const items = Array.isArray(shop.items)
      ? shop.items
      : Array.isArray(shop.orderItems)
        ? shop.orderItems
        : [];
    const computedTotal = items.reduce(
      (sum, item) => sum + (item.subtotal ?? item.totalPrice ?? item.price * item.quantity),
      0
    );

    return {
      shopId: shop.shopId,
      sellerId: shop.sellerId,
      shopName: shop.shopName || shop.sellerName || 'Cửa hàng',
      sellerName: shop.sellerName,
      items,
      totalAmount: shop.totalAmount ?? shop.totalPrice ?? shop.subtotal ?? computedTotal,
      shippingFee: shop.shippingFee,
    };
  });

  const computedGrandTotal = shops.reduce((sum, s) => sum + s.totalAmount, 0);
  const grandTotal = Array.isArray(raw)
    ? computedGrandTotal
    : raw?.grandTotal ?? raw?.totalAmount ?? raw?.totalPrice ?? computedGrandTotal;

  return { shops, grandTotal };
}

export const orderApi = {
  async previewOrders(payload: OrderPreviewPayload): Promise<OrderPreviewResponse> {
    const res = await axiosClient.post('/api/orders/preview', payload);
    const unwrapped = unwrapData<RawPreview | RawShopPreview[]>(res);
    return normalizePreview(unwrapped);
  },

  async createOrder(payload: CreateOrderPayload): Promise<Order[]> {
    const res = await axiosClient.post('/api/orders', payload);
    const unwrapped = unwrapData<RawOrder | RawOrder[]>(res);
    if (Array.isArray(unwrapped)) {
      return unwrapped.map(normalizeOrder);
    }
    return unwrapped ? [normalizeOrder(unwrapped)] : [];
  },

  async getOrders(params: OrderQueryParams = {}): Promise<OrderPageResponse> {
    const cleanParams: Record<string, string | number> = {
      page: params.page ?? 0,
      size: params.size ?? 10,
    };
    if (params.status) {
      cleanParams.status = params.status;
    }

    const res = (await axiosClient.get('/api/orders', {
      params: cleanParams,
    })) as unknown as RawOrderPage | RawOrder[];

    if (Array.isArray(res)) {
      return {
        content: res.map(normalizeOrder),
        totalElements: res.length,
        totalPages: 1,
        page: cleanParams.page as number,
        size: cleanParams.size as number,
      };
    }

    const nested = res?.data && !Array.isArray(res.data) ? res.data : null;
    const source = nested ?? res;
    const rawList = Array.isArray(source?.content)
      ? source.content
      : Array.isArray(res?.data)
        ? res.data
        : [];

    return {
      content: rawList.map(normalizeOrder),
      totalElements: source?.totalElements ?? rawList.length,
      totalPages: source?.totalPages ?? 1,
      page: source?.number ?? res?.page ?? (cleanParams.page as number),
      size: source?.size ?? (cleanParams.size as number),
    };
  },

  async getOrderById(id: string | number): Promise<Order> {
    const res = await axiosClient.get(`/api/orders/${id}`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },

  async cancelOrder(id: string | number): Promise<Order> {
    const res = await axiosClient.patch(`/api/orders/${id}/cancel`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },

  async completeOrder(id: string | number): Promise<Order> {
    const res = await axiosClient.patch(`/api/orders/${id}/complete`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },
};
