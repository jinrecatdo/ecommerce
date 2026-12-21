import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ActiveShopRoute } from '../components/common/ActiveShopRoute';
import { AdminRoute } from '../components/common/AdminRoute';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { ScrollToTop } from '../components/common/ScrollToTop';
import { MainLayout } from '../components/layout/MainLayout';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { OrdersPage } from '../pages/OrdersPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { ShopDetailPage } from '../pages/ShopDetailPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminOrderDetailPage } from '../pages/admin/AdminOrderDetailPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { AdminProductDetailPage } from '../pages/admin/AdminProductDetailPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminShopDetailPage } from '../pages/admin/AdminShopDetailPage';
import { AdminShopsPage } from '../pages/admin/AdminShopsPage';
import { AdminUserDetailPage } from '../pages/admin/AdminUserDetailPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { SellerOrderDetailPage } from '../pages/seller/SellerOrderDetailPage';
import { SellerOrdersPage } from '../pages/seller/SellerOrdersPage';
import { SellerProductDetailPage } from '../pages/seller/SellerProductDetailPage';
import { SellerProductsPage } from '../pages/seller/SellerProductsPage';
import { ShopPage } from '../pages/seller/ShopPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/shops/:id" element={<ShopDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route element={<ActiveShopRoute />}>
              <Route path="/seller/products" element={<SellerProductsPage />} />
              <Route
                path="/seller/products/:id"
                element={<SellerProductDetailPage />}
              />
              <Route path="/seller/orders" element={<SellerOrdersPage />} />
              <Route
                path="/seller/orders/:id"
                element={<SellerOrderDetailPage />}
              />
            </Route>

            <Route element={<AdminRoute />}>
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
              <Route path="/admin/shops" element={<AdminShopsPage />} />
              <Route path="/admin/shops/:id" element={<AdminShopDetailPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/products" element={<AdminProductsPage />} />
              <Route
                path="/admin/products/:id"
                element={<AdminProductDetailPage />}
              />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
              <Route
                path="/admin/orders/:id"
                element={<AdminOrderDetailPage />}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
