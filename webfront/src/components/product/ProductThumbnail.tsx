import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { productApi } from '../../api/productApi';
import {
  extractPrimaryImage,
  type ProductWithImages,
} from '../../utils/productImage';

const imageCache = new Map<number, string>();
const inflightRequests = new Map<number, Promise<string>>();

function fetchProductThumbnail(productId: number): Promise<string> {
  const cached = imageCache.get(productId);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }

  const inflight = inflightRequests.get(productId);
  if (inflight) {
    return inflight;
  }

  const promise = productApi
    .getProductById(productId)
    .then((product) => {
      const url = extractPrimaryImage(product);
      imageCache.set(productId, url);
      return url;
    })
    .catch(() => '')
    .finally(() => {
      inflightRequests.delete(productId);
    });

  inflightRequests.set(productId, promise);
  return promise;
}

interface ProductThumbnailProps {
  productId?: number;
  item?: ProductWithImages | null;
  alt: string;
  iconClassName?: string;
}

export function ProductThumbnail({
  productId,
  item,
  alt,
  iconClassName = 'h-5 w-5',
}: ProductThumbnailProps) {
  const directSrc = extractPrimaryImage(item);
  const cachedSrc = productId ? imageCache.get(productId) : undefined;
  const [fetchedMap, setFetchedMap] = useState<Record<number, string>>({});
  const [failedSrc, setFailedSrc] = useState<string>('');

  const resolvedSrc =
    directSrc ||
    cachedSrc ||
    (productId ? fetchedMap[productId] || '' : '');

  useEffect(() => {
    if (directSrc || !productId || imageCache.has(productId)) return;
    let isCancelled = false;

    fetchProductThumbnail(productId).then((url) => {
      if (isCancelled || !url) return;
      setFetchedMap((prev) => ({ ...prev, [productId]: url }));
    });

    return () => {
      isCancelled = true;
    };
  }, [directSrc, productId]);

  if (resolvedSrc && resolvedSrc !== failedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(resolvedSrc)}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center text-slate-400">
      <ShoppingBag className={iconClassName} />
    </div>
  );
}
