import axiosClient from './axiosClient';
import type {
  AdminOrderQueryParams,
  AdminProduct,
  AdminProductQueryParams,
  AdminShop,
  AdminShopQueryParams,
  AdminUser,
  AdminUserQueryParams,
  PageResponse,
} from '../types/admin';
import type { Order, OrderItem, OrderPageResponse } from '../types/order';
import type {
  AdminCategoryQueryParams,
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../types/category';

interface RawPage<T> {
  content?: T[];
  data?:
    | T[]
    | {
        content?: T[];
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

function unwrap<T>(res: unknown): T {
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

function normalizePage<T>(
  raw: RawPage<T> | T[],
  page: number,
  size: number
): PageResponse<T> {
  if (Array.isArray(raw)) {
    return {
      content: raw,
      totalElements: raw.length,
      totalPages: 1,
      page,
      size,
    };
  }

  const nested = raw?.data && !Array.isArray(raw.data) ? raw.data : null;
  const source = nested ?? raw;
  const content = Array.isArray(source?.content)
    ? source.content
    : Array.isArray(raw?.data)
      ? raw.data
      : [];

  return {
    content,
    totalElements: source?.totalElements ?? content.length,
    totalPages: source?.totalPages ?? 1,
    page: source?.number ?? raw?.page ?? page,
    size: source?.size ?? size,
  };
}

export const adminApi = {
  async getUsers(
    params: AdminUserQueryParams = {}
  ): Promise<PageResponse<AdminUser>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const cleanParams: Record<string, string | number | boolean> = {
      page,
      size,
    };
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
    if (params.role?.trim()) cleanParams.role = params.role.trim();
    if (params.isActive === 'true' || params.isActive === 'false') {
      cleanParams.isActive = params.isActive === 'true';
    }

    const res = (await axiosClient.get('/api/admin/users', {
      params: cleanParams,
    })) as unknown as RawPage<AdminUser> | AdminUser[];
    return normalizePage(res, page, size);
  },

  async getUserById(id: string | number): Promise<AdminUser> {
    const res = await axiosClient.get(`/api/admin/users/${id}`);
    return unwrap<AdminUser>(res);
  },

  async updateUserStatus(id: number, isActive: boolean): Promise<AdminUser> {
    const res = await axiosClient.patch(`/api/admin/users/${id}/status`, {
      isActive,
    });
    return unwrap<AdminUser>(res);
  },

  async deleteUser(id: number): Promise<void> {
    await axiosClient.delete(`/api/admin/users/${id}`);
  },

  async getShops(
    params: AdminShopQueryParams = {}
  ): Promise<PageResponse<AdminShop>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const cleanParams: Record<string, string | number> = { page, size };
    if (params.status) cleanParams.status = params.status;
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();

    const res = (await axiosClient.get('/api/admin/shops', {
      params: cleanParams,
    })) as unknown as RawPage<AdminShop> | AdminShop[];
    return normalizePage(res, page, size);
  },

  async approveShop(id: number): Promise<AdminShop> {
    const res = await axiosClient.patch(`/api/admin/shops/${id}/approve`);
    return unwrap<AdminShop>(res);
  },

  async rejectShop(id: number): Promise<AdminShop> {
    const res = await axiosClient.patch(`/api/admin/shops/${id}/reject`);
    return unwrap<AdminShop>(res);
  },

  async banShop(id: number): Promise<AdminShop> {
    const res = await axiosClient.patch(`/api/admin/shops/${id}/ban`);
    return unwrap<AdminShop>(res);
  },

  async getShopById(id: string | number): Promise<AdminShop | null> {
    try {
      const res = await axiosClient.get(`/api/admin/shops/${id}`);
      return unwrap<AdminShop>(res);
    } catch {
      const list = await adminApi.getShops({ page: 0, size: 100 });
      return list.content.find((s) => String(s.id) === String(id)) ?? null;
    }
  },

  async getProducts(
    params: AdminProductQueryParams = {}
  ): Promise<PageResponse<AdminProduct>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const cleanParams: Record<string, string | number | boolean> = {
      page,
      size,
    };

    if (params.isActive === 'true' || params.isActive === 'false') {
      cleanParams.isActive = params.isActive === 'true';
    }
    if (params.categoryId?.trim()) cleanParams.categoryId = params.categoryId.trim();
    if (params.shopId?.trim()) cleanParams.shopId = params.shopId.trim();
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
    if (params.sortBy) cleanParams.sortBy = params.sortBy;
    if (params.sortDir) cleanParams.sortDir = params.sortDir;

    const res = (await axiosClient.get('/api/admin/products', {
      params: cleanParams,
    })) as unknown as RawPage<AdminProduct> | AdminProduct[];
    return normalizePage(res, page, size);
  },

  async getProductById(id: string | number): Promise<AdminProduct> {
    const res = await axiosClient.get(`/api/admin/products/${id}`);
    return unwrap<AdminProduct>(res);
  },

  async deleteProduct(id: string | number): Promise<void> {
    await axiosClient.delete(`/api/admin/products/${id}`);
  },

  async deleteReview(reviewId: number): Promise<void> {
    await axiosClient.delete(`/api/admin/reviews/${reviewId}`);
  },

  async getCategories(
    params: AdminCategoryQueryParams = {}
  ): Promise<Category[]> {
    const cleanParams: Record<string, string | boolean> = {};
    if (params.isActive === 'true' || params.isActive === 'false') {
      cleanParams.isActive = params.isActive === 'true';
    }
    if (params.keyword?.trim()) {
      cleanParams.keyword = params.keyword.trim();
    }

    const res = (await axiosClient.get('/api/admin/categories', {
      params: cleanParams,
    })) as unknown as
      | Category[]
      | { data?: Category[]; content?: Category[] };

    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.content)) return res.content;
    return [];
  },

  async createCategory(payload: CreateCategoryPayload): Promise<Category> {
    const res = await axiosClient.post('/api/admin/categories', {
      name: payload.name.trim(),
      ...(payload.iconUrl?.trim() ? { iconUrl: payload.iconUrl.trim() } : {}),
      sortOrder: payload.sortOrder,
      isActive: payload.isActive,
    });
    return unwrap<Category>(res);
  },

  async updateCategory(
    id: number,
    payload: UpdateCategoryPayload
  ): Promise<Category> {
    const res = await axiosClient.put(`/api/admin/categories/${id}`, {
      name: payload.name.trim(),
      sortOrder: payload.sortOrder,
      isActive: payload.isActive,
    });
    return unwrap<Category>(res);
  },

  async uploadCategoryImage(id: number, file: File): Promise<Category> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.put(`/api/admin/categories/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<Category>(res);
  },

  async updateCategoryStatus(
    id: number,
    isActive: boolean
  ): Promise<Category> {
    const res = await axiosClient.patch(`/api/admin/categories/${id}/status`, {
      isActive,
    });
    return unwrap<Category>(res);
  },

  async updateCategoryOrder(
    id: number,
    sortOrder: number
  ): Promise<Category> {
    const res = await axiosClient.patch(`/api/admin/categories/${id}/order`, {
      sortOrder,
    });
    return unwrap<Category>(res);
  },

  async deleteCategory(id: number): Promise<void> {
    await axiosClient.delete(`/api/admin/categories/${id}`);
  },

  async getOrders(
    params: AdminOrderQueryParams = {}
  ): Promise<OrderPageResponse> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const cleanParams: Record<string, string | number> = { page, size };
    if (params.status) cleanParams.status = params.status;
    if (params.shopId?.trim()) cleanParams.shopId = params.shopId.trim();
    if (params.userId?.trim()) cleanParams.userId = params.userId.trim();
    if (params.orderCode?.trim()) cleanParams.orderCode = params.orderCode.trim();

    const res = (await axiosClient.get('/api/admin/orders', {
      params: cleanParams,
    })) as unknown as RawPage<Order> | Order[];

    const normalized = normalizePage<Order>(res, page, size);
    const content = normalized.content.map((raw) => {
      const r = raw as Order & {
        orderItems?: OrderItem[];
        totalPrice?: number;
      };
      const items = Array.isArray(r.items)
        ? r.items
        : Array.isArray(r.orderItems)
          ? r.orderItems
          : [];
      const computedTotal = items.reduce(
        (sum, item) =>
          sum + (item.subtotal ?? item.totalPrice ?? item.price * item.quantity),
        0
      );
      return {
        ...r,
        items,
        totalAmount: r.totalAmount ?? r.totalPrice ?? computedTotal,
      };
    });

    return {
      ...normalized,
      content,
    };
  },

  async getOrderById(id: string | number): Promise<Order> {
    const res = await axiosClient.get(`/api/admin/orders/${id}`);
    const raw = unwrap<
      Order & {
        orderItems?: OrderItem[];
        totalPrice?: number;
      }
    >(res);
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
  },
};
