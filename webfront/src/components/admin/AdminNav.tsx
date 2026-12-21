import {
  ClipboardList,
  LayoutGrid,
  Package,
  Shield,
  Store,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

type AdminTab = 'users' | 'shops' | 'categories' | 'products' | 'orders';

export function AdminNav({ activeTab }: { activeTab: AdminTab }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center gap-3 bg-slate-950 px-5 py-4 text-white">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-bold sm:text-lg">
            Quản Trị Hệ Thống (Admin)
          </h1>
          <p className="text-xs text-slate-300">
            Quản lý người dùng, cửa hàng, sản phẩm và đơn hàng
          </p>
        </div>
      </div>

      <div className="flex flex-wrap border-t border-slate-200 bg-white px-4">
        <Link
          to="/admin/users"
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
            activeTab === 'users'
              ? 'border-blue-600 font-bold text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-950'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Người dùng</span>
        </Link>

        <Link
          to="/admin/shops"
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
            activeTab === 'shops'
              ? 'border-blue-600 font-bold text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-950'
          }`}
        >
          <Store className="h-4 w-4" />
          <span>Cửa hàng</span>
        </Link>

        <Link
          to="/admin/categories"
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
            activeTab === 'categories'
              ? 'border-blue-600 font-bold text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-950'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Danh mục</span>
        </Link>

        <Link
          to="/admin/products"
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
            activeTab === 'products'
              ? 'border-blue-600 font-bold text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-950'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Sản phẩm</span>
        </Link>

        <Link
          to="/admin/orders"
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
            activeTab === 'orders'
              ? 'border-blue-600 font-bold text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-950'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Đơn hàng</span>
        </Link>
      </div>
    </div>
  );
}
