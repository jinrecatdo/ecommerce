import axiosClient from './axiosClient';
import type {
  Order,
  OrderItem,
  OrderPageResponse,
  OrderQueryParams,
} from '../types/order';

interface RawOrder extends Omit<Order, 'items' | 'totalAmount'> {
  items?: OrderItem[];
  orderItems?: OrderItem[];
  totalAmount?: number;
  totalPrice?: number;
}

interface RawOrderPage {
  content?: RawOrder[];
  data?:
    | RawOrder[]
    | {
        content?: RawOrder[];
        totalElements?: number;
        totalPages?: number;
        number?: number;
        size?: number;
      };
  totalElements?: number;
  totalPages?: number;
  number?: number;
  page?: number;
  size?: number;
}

function unwrapData<T>(res: unknown): T {
  if (
    res &&
    typeof res === 'object' &&
    'data' in res &&
    (res as { data?: T }).data !== undefined
  ) {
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
    (sum, item) =>
      sum + (item.subtotal ?? item.totalPrice ?? item.price * item.quantity),
    0
  );

  return {
    ...raw,
    items,
    totalAmount: raw.totalAmount ?? raw.totalPrice ?? computedTotal,
  };
}

export const sellerOrderApi = {
  async getOrders(params: OrderQueryParams = {}): Promise<OrderPageResponse> {
    const cleanParams: Record<string, string | number> = {
      page: params.page ?? 0,
      size: params.size ?? 10,
    };
    if (params.status) {
      cleanParams.status = params.status;
    }
    if (params.orderCode?.trim()) {
      cleanParams.orderCode = params.orderCode.trim();
    }

    const res = (await axiosClient.get('/api/seller/orders', {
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
    const res = await axiosClient.get(`/api/seller/orders/${id}`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },

  async confirmOrder(id: string | number): Promise<Order> {
    const res = await axiosClient.patch(`/api/seller/orders/${id}/confirm`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },

  async shipOrder(id: string | number): Promise<Order> {
    const res = await axiosClient.patch(`/api/seller/orders/${id}/ship`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },

  async cancelOrder(id: string | number): Promise<Order> {
    const res = await axiosClient.patch(`/api/seller/orders/${id}/cancel`);
    const unwrapped = unwrapData<RawOrder>(res);
    return normalizeOrder(unwrapped);
  },
};
