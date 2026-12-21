import axiosClient from './axiosClient';
import type {
  Product,
  ProductPageResponse,
  ProductQueryParams,
} from '../types/product';

interface RawProductPage {
  content?: Product[];
  data?: Product[] | { content?: Product[]; totalElements?: number; totalPages?: number; number?: number; size?: number };
  totalElements?: number;
  totalPages?: number;
  number?: number;
  page?: number;
  size?: number;
}

export const productApi = {
  async getProducts(params: ProductQueryParams = {}): Promise<ProductPageResponse> {
    const cleanParams: Record<string, string | number> = {
      page: params.page ?? 0,
      size: params.size ?? 10,
    };

    if (params.categoryId !== undefined && params.categoryId !== '') {
      cleanParams.categoryId = params.categoryId;
    }
    if (params.keyword && params.keyword.trim() !== '') {
      cleanParams.keyword = params.keyword.trim();
    }
    if (params.minRating !== undefined && params.minRating !== '') {
      cleanParams.minRating = params.minRating;
    }
    if (params.sortBy) {
      cleanParams.sortBy = params.sortBy;
    }
    if (params.sortDir) {
      cleanParams.sortDir = params.sortDir;
    }

    const response = (await axiosClient.get<RawProductPage | Product[]>(
      '/api/products',
      { params: cleanParams }
    )) as unknown as RawProductPage | Product[];

    if (Array.isArray(response)) {
      return {
        content: response,
        totalElements: response.length,
        totalPages: 1,
        page: cleanParams.page as number,
        size: cleanParams.size as number,
      };
    }

    const nested =
      response?.data && !Array.isArray(response.data) ? response.data : null;
    const source = nested ?? response;
    const content = Array.isArray(source?.content)
      ? source.content
      : Array.isArray(response?.data)
        ? response.data
        : [];

    return {
      content,
      totalElements: source?.totalElements ?? content.length,
      totalPages: source?.totalPages ?? 1,
      page: source?.number ?? (response?.page ?? (cleanParams.page as number)),
      size: source?.size ?? (cleanParams.size as number),
    };
  },

  async getProductById(id: string | number): Promise<Product> {
    const response = (await axiosClient.get<
      Product | { data?: Product }
    >(`/api/products/${id}`)) as unknown as Product | { data?: Product };

    if (
      response &&
      typeof response === 'object' &&
      'data' in response &&
      response.data
    ) {
      return response.data;
    }
    return response as Product;
  },
};
