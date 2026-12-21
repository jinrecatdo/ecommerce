import axiosClient from './axiosClient';
import type { Category } from '../types/category';

interface WrappedCategoryResponse {
  data?: Category[];
  content?: Category[];
}

export const categoryApi = {
  async getActiveCategories(): Promise<Category[]> {
    const response = (await axiosClient.get<
      Category[] | WrappedCategoryResponse
    >('/api/categories')) as unknown as Category[] | WrappedCategoryResponse;

    if (Array.isArray(response)) {
      return response;
    }
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    if (Array.isArray(response?.content)) {
      return response.content;
    }
    return [];
  },
};
