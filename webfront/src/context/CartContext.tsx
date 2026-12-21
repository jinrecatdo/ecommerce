import { type ReactNode, useEffect, useState } from 'react';
import { cartApi } from '../api/cartApi';
import type { Cart } from '../types/cart';
import { useAuth } from './useAuth';
import { CartContext } from './useCart';

const EMPTY_CART: Cart = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let isCancelled = false;

    cartApi
      .getCart()
      .then((data) => {
        if (!isCancelled) {
          setCart(data);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setCart(EMPTY_CART);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated]);

  const activeCart = isAuthenticated ? cart : EMPTY_CART;

  const refreshCart = async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setIsLoading(true);
    try {
      const data = await cartApi.getCart();
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId: number, quantity = 1) => {
    setIsLoading(true);
    try {
      const data = await cartApi.addItem({ productId, quantity });
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    setIsLoading(true);
    try {
      const data = await cartApi.updateItemQuantity(productId, { quantity });
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const increaseQuantity = async (productId: number, amount = 1) => {
    setIsLoading(true);
    try {
      const data = await cartApi.increaseItem(productId, amount);
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const decreaseQuantity = async (productId: number, amount = 1) => {
    setIsLoading(true);
    try {
      const data = await cartApi.decreaseItem(productId, amount);
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (productId: number) => {
    setIsLoading(true);
    try {
      const data = await cartApi.removeItem(productId);
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    setIsLoading(true);
    try {
      const data = await cartApi.clearCart();
      setCart(data);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart: activeCart,
        isLoading,
        refreshCart,
        addToCart,
        updateQuantity,
        increaseQuantity,
        decreaseQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
