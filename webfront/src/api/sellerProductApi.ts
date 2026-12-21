import axiosClient from './axiosClient';
import type {
  CreateSellerProductPayload,
  SellerProduct,
  SellerProductPageResponse,
  SellerProductQueryParams,
  UpdateSellerProductPayload,
} from '../types/sellerProduct';

interface RawSellerProductPage {
  content?: SellerProduct[];
  data?:
    | SellerProduct[]
    | {
        content?: SellerProduct[];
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

export const sellerProductApi = {
  async getProducts(
    params: SellerProductQueryParams = {}
  ): Promise<SellerProductPageResponse> {
    const cleanParams: Record<string, string | number | boolean> = {
      page: params.page ?? 0,
      size: params.size ?? 10,
    };

    if (params.isActive === 'true' || params.isActive === 'false') {
      cleanParams.isActive = params.isActive === 'true';
    }
    if (params.keyword && params.keyword.trim()) {
      cleanParams.keyword = params.keyword.trim();
    }

    const res = (await axiosClient.get('/api/seller/products', {
      params: cleanParams,
    })) as unknown as RawSellerProductPage | SellerProduct[];

    if (Array.isArray(res)) {
      return {
        content: res,
        totalElements: res.length,
        totalPages: 1,
        page: cleanParams.page as number,
        size: cleanParams.size as number,
      };
    }

    const nested = res?.data && !Array.isArray(res.data) ? res.data : null;
    const source = nested ?? res;
    const content = Array.isArray(source?.content)
      ? source.content
      : Array.isArray(res?.data)
        ? res.data
        : [];

    return {
      content,
      totalElements: source?.totalElements ?? content.length,
      totalPages: source?.totalPages ?? 1,
      page: source?.number ?? res?.page ?? (cleanParams.page as number),
      size: source?.size ?? (cleanParams.size as number),
    };
  },

  async getProductById(id: string | number): Promise<SellerProduct> {
    const res = await axiosClient.get(`/api/seller/products/${id}`);
    return unwrap<SellerProduct>(res);
  },

  async createProduct(
    payload: CreateSellerProductPayload
  ): Promise<SellerProduct> {
    const formData = new FormData();
    formData.append('categoryId', String(payload.categoryId));
    formData.append('name', payload.name);
    formData.append('description', payload.description);
    formData.append('price', String(payload.price));
    formData.append('stockQuantity', String(payload.stockQuantity));
    formData.append('isActive', String(payload.isActive));
    formData.append('primaryImage', payload.primaryImage);

    if (payload.secondaryImages && payload.secondaryImages.length > 0) {
      payload.secondaryImages.slice(0, 4).forEach((file) => {
        formData.append('secondaryImages', file);
      });
    }

    const res = await axiosClient.post('/api/seller/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<SellerProduct>(res);
  },

  async updateProduct(
    id: number,
    payload: UpdateSellerProductPayload
  ): Promise<SellerProduct> {
    const res = await axiosClient.put(`/api/seller/products/${id}`, payload);
    return unwrap<SellerProduct>(res);
  },

  async updateImageAtOrder(
    id: number,
    order: number,
    file: File
  ): Promise<SellerProduct> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.put(
      `/api/seller/products/${id}/images/${order}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return unwrap<SellerProduct>(res);
  },

  async updateSecondaryImages(
    id: number,
    files: File[]
  ): Promise<SellerProduct> {
    const formData = new FormData();
    files.slice(0, 4).forEach((file) => {
      formData.append('files', file);
    });
    const res = await axiosClient.put(
      `/api/seller/products/${id}/images/secondary`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return unwrap<SellerProduct>(res);
  },

  async deleteSecondaryImage(id: number, order: number): Promise<void> {
    await axiosClient.delete(`/api/seller/products/${id}/images/${order}`);
  },

  async updateStatus(id: number, isActive: boolean): Promise<SellerProduct> {
    const res = await axiosClient.patch(`/api/seller/products/${id}/status`, {
      isActive,
    });
    return unwrap<SellerProduct>(res);
  },

  async updateStock(
    id: number,
    stockQuantity: number
  ): Promise<SellerProduct> {
    const res = await axiosClient.patch(`/api/seller/products/${id}/stock`, {
      stockQuantity,
    });
    return unwrap<SellerProduct>(res);
  },
};
