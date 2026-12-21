export interface ProductImageLike {
  id?: number;
  imageUrl?: string;
  url?: string;
  isPrimary?: boolean;
  displayOrder?: number;
  sortOrder?: number;
}

export interface ProductWithImages {
  primaryImageUrl?: string;
  productImageUrl?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  productThumbnailUrl?: string;
  productImage?: string;
  image?: string;
  imgUrl?: string;
  images?: Array<string | ProductImageLike>;
  product?: ProductWithImages;
}

export function extractImageUrl(item: unknown): string {
  if (!item) return '';
  if (typeof item === 'string') return item.trim();
  if (typeof item === 'object') {
    const obj = item as ProductImageLike;
    const raw = obj.imageUrl || obj.url || '';
    return typeof raw === 'string' ? raw.trim() : '';
  }
  return '';
}

export function extractProductGallery(
  product: ProductWithImages | null | undefined
): string[] {
  if (!product) return [];

  const list: string[] = [];
  const directFields = [
    product.primaryImageUrl,
    product.productImageUrl,
    product.imageUrl,
    product.thumbnailUrl,
    product.productThumbnailUrl,
    product.productImage,
    product.image,
    product.imgUrl,
  ];
  directFields.forEach((val) => {
    if (typeof val === 'string' && val.trim()) {
      list.push(val.trim());
    }
  });

  if (Array.isArray(product.images)) {
    const sorted = [...product.images].sort((a, b) => {
      const aPrimary = typeof a === 'object' && a?.isPrimary ? 0 : 1;
      const bPrimary = typeof b === 'object' && b?.isPrimary ? 0 : 1;
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      const aOrder =
        typeof a === 'object' ? (a?.displayOrder ?? a?.sortOrder ?? 99) : 99;
      const bOrder =
        typeof b === 'object' ? (b?.displayOrder ?? b?.sortOrder ?? 99) : 99;
      return aOrder - bOrder;
    });

    sorted.forEach((item) => {
      const url = extractImageUrl(item);
      if (url) list.push(url);
    });
  }

  if (product.product) {
    list.push(...extractProductGallery(product.product));
  }

  return Array.from(new Set(list.filter(Boolean)));
}

export function extractPrimaryImage(
  product: ProductWithImages | null | undefined
): string {
  return extractProductGallery(product)[0] || '';
}
