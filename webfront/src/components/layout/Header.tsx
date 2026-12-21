import {
  ClipboardList,
  LogOut,
  Search,
  Shield,
  ShoppingCart,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { type FormEvent, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useCart } from '../../context/useCart';
import { Logo } from '../common/Logo';

export function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cart } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentKeyword = searchParams.get('keyword') ?? '';
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isAdmin = Boolean(
    isAuthenticated && (user?.role || '').toUpperCase().includes('ADMIN')
  );

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const rawKeyword = searchInputRef.current?.value ?? '';
    const nextParams = new URLSearchParams(searchParams);
    if (rawKeyword.trim()) {
      nextParams.set('keyword', rawKeyword.trim());
    } else {
      nextParams.delete('keyword');
    }
    nextParams.set('page', '0');
    navigate(`/?${nextParams.toString()}`);
  };

  return (
    <header className="sticky top-0 z-40 shadow-md">
      {/* Top Utility Bar (Đen - Trắng) */}
      <div className="bg-slate-950 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-end px-4 py-1.5">
          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                {(user.role || '').toUpperCase().includes('ADMIN') && (
                  <Link
                    to="/admin/users"
                    className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-0.5 font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    <Shield className="h-3 w-3" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-blue-400"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName || user.username || 'Avatar'}
                      className="h-4 w-4 rounded-full object-cover ring-1 ring-white/40"
                    />
                  ) : (
                    <UserIcon className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {user.username || user.fullName || user.name || user.email}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex cursor-pointer items-center gap-1 text-slate-300 hover:text-white"
                  title="Đăng xuất"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Thoát</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 font-medium">
                <Link
                  to="/register"
                  className="text-white transition-colors hover:text-blue-400"
                >
                  Đăng ký
                </Link>
                <span className="text-slate-700">|</span>
                <Link
                  to="/login"
                  className="text-white transition-colors hover:text-blue-400"
                >
                  Đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Header (Xanh dương - Trắng - Đen) */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3.5 sm:gap-8">
          <div className="shrink-0">
            <Logo variant="light" />
          </div>

          {!isAdmin && (
            <>
              {/* Search Bar */}
              <div className="flex-1">
                <form
                  onSubmit={handleSearch}
                  className="flex items-center rounded-sm bg-white p-1 shadow-sm ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-slate-950"
                >
                  <input
                    key={currentKeyword}
                    ref={searchInputRef}
                    type="text"
                    defaultValue={currentKeyword}
                    className="w-full bg-transparent px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Tìm kiếm"
                    className="flex cursor-pointer items-center justify-center rounded-sm bg-slate-950 px-5 py-2 text-white transition-colors hover:bg-slate-800"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>
              </div>

              {/* Right Actions: Shop, Orders & Cart */}
              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <Link
                  to="/shop"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/shop', { state: { checkTs: Date.now() } });
                  }}
                  aria-label="Shop"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-white transition-colors hover:bg-white/15"
                >
                  <Store className="h-5 w-5" />
                  <span className="hidden text-xs font-semibold sm:inline">
                    Shop
                  </span>
                </Link>

                <Link
                  to="/orders"
                  aria-label="Đơn hàng"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-white transition-colors hover:bg-white/15"
                >
                  <ClipboardList className="h-5 w-5" />
                  <span className="hidden text-xs font-semibold sm:inline">
                    Đơn hàng
                  </span>
                </Link>

                <Link
                  to="/cart"
                  aria-label="Giỏ hàng"
                  className="inline-flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-white transition-colors hover:bg-white/15"
                >
                  <div className="relative flex items-center justify-center">
                    <ShoppingCart className="h-6 w-6" />
                    <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[11px] font-bold text-white ring-2 ring-blue-600">
                      {cart.totalItems}
                    </span>
                  </div>
                  <span className="hidden text-xs font-semibold sm:inline">
                    Giỏ hàng
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
