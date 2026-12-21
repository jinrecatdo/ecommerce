import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { shopApi } from '../../api/shopApi';
import { useAuth } from '../../context/useAuth';
import type { Shop } from '../../types/shop';
import { resolveShopStatus } from '../../utils/shopStatus';

export function ActiveShopRoute() {
  const { user } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    let isCancelled = false;

    shopApi
      .getMyShop()
      .then((data) => {
        if (!isCancelled) setShop(data);
      })
      .catch(() => {
        if (!isCancelled) setShop(null);
      })
      .finally(() => {
        if (!isCancelled) setIsLoaded(true);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const { category } = resolveShopStatus(shop, user?.role);
  const isApproved = Boolean(shop) && category === 'APPROVED';

  if (!shop || !isApproved) {
    return <Navigate to="/shop" replace />;
  }

  return <Outlet />;
}
