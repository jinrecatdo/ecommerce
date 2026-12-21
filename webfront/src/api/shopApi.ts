import axios from 'axios';
import axiosClient from './axiosClient';
import type { Product } from '../types/product';
import type {
  PublicShopDetail,
  RegisterShopPayload,
  Shop,
  UpdateShopPayload,
} from '../types/shop';

function unwrap<T>(res: unknown): T {
  if (res && typeof res === 'object') {
    const obj = res as { data?: T; result?: T; shop?: T };
    if (obj.data !== undefined) return obj.data;
    if (obj.result !== undefined) return obj.result;
    if (obj.shop !== undefined) return obj.shop;
  }
  return res as T;
}

export const shopApi = {
  async getMyShop(): Promise<Shop | null> {
    try {
      const res = await axiosClient.get('/api/shops/me');
      const data = unwrap<Shop | null>(res);
      if (!data || (typeof data === 'object' && !('id' in data) && !('shopName' in data))) {
        return null;
      }
      return data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async registerShop(payload: RegisterShopPayload): Promise<Shop> {
    const res = await axiosClient.post('/api/shops', {
      shopName: payload.shopName,
      description: payload.description,
      ...(payload.logoUrl?.trim() ? { logoUrl: payload.logoUrl.trim() } : {}),
      address: payload.address,
      phone: payload.phone,
    });
    return unwrap<Shop>(res);
  },

  async updateMyShop(payload: UpdateShopPayload): Promise<Shop> {
    const res = await axiosClient.put('/api/shops/me', payload);
    return unwrap<Shop>(res);
  },

  async uploadShopLogo(file: File): Promise<Shop | { logoUrl?: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await axiosClient.put('/api/shops/me/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return unwrap<Shop | { logoUrl?: string }>(res);
  },

  async getPublicShopById(id: string | number): Promise<PublicShopDetail> {
    const res = await axiosClient.get(`/api/shops/${id}`);
    const data = unwrap<
      Shop & {
        shop?: Shop;
        products?: Product[];
        items?: Product[];
      }
    >(res);

    const shopInfo: Shop = data?.shop ? data.shop : data;
    const products: Product[] = Array.isArray(data?.products)
      ? data.products
      : Array.isArray(data?.items)
        ? data.items
        : [];

    return {
      shop: shopInfo,
      products,
    };
  },
};
