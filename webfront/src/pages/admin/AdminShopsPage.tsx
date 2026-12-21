import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Phone,
  Search,
  Store,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import type { AdminShop } from '../../types/admin';

type ShopFilterStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'BANNED';

const SHOP_STATUS_TABS: Array<{
  value: ShopFilterStatus;
  label: string;
}> = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'REJECTED', label: 'Đã từ chối' },
  { value: 'BANNED', label: 'Đã khóa' },
];

export function AdminShopsPage() {
  const [shops, setShops] = useState<AdminShop[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);
  const [statusFilter, setStatusFilter] =
    useState<ShopFilterStatus>('PENDING');
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busyShopId, setBusyShopId] = useState<number | null>(null);

  const requestKey = `${statusFilter}|${keyword}|${page}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    adminApi
      .getShops({
        status: statusFilter,
        keyword,
        page,
        size: 10,
      })
      .then((res) => {
        if (isCancelled) return;
        setShops(res.content);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải danh sách cửa hàng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledKey(requestKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [statusFilter, keyword, page, requestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const runShopAction = async (
    shop: AdminShop,
    action: () => Promise<AdminShop>,
    successMsg: string,
    fallbackError: string
  ) => {
    try {
      setBusyShopId(shop.id);
      setErrorMsg(null);
      setActionMsg(null);
      await action();
      setActionMsg(successMsg);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, fallbackError));
    } finally {
      setBusyShopId(null);
    }
  };

  return (
    <div className="space-y-4">
      <AdminNav activeTab="shops" />

      {/* Status Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {SHOP_STATUS_TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setPage(0);
                setStatusFilter(tab.value);
              }}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.value
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên shop..."
              className="w-full rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Tìm
          </button>
        </form>
      </div>

      {actionMsg && (
        <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>{actionMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Shops List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-lg bg-white"
            />
          ))}
        </div>
      ) : shops.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
          <Store className="h-12 w-12 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Không có cửa hàng nào
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {shops.map((shop) => {
            const isPending = statusFilter === 'PENDING';
            const isActive = statusFilter === 'ACTIVE';
            const isBanned = statusFilter === 'BANNED';
            const isRejected = statusFilter === 'REJECTED';
            const isBusy = busyShopId === shop.id;

            return (
              <div
                key={shop.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <Link
                    to={`/admin/shops/${shop.id}`}
                    state={{ shop, fromStatus: statusFilter }}
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 hover:border-blue-600"
                  >
                    {shop.logoUrl ? (
                      <img
                        src={shop.logoUrl}
                        alt={shop.shopName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-blue-600 text-white">
                        <Store className="h-6 w-6" />
                      </div>
                    )}
                  </Link>

                  <div className="space-y-1">
                    <Link
                      to={`/admin/shops/${shop.id}`}
                      state={{ shop, fromStatus: statusFilter }}
                      className="inline-block text-sm font-bold text-slate-950 hover:text-blue-600"
                    >
                      {shop.shopName}
                    </Link>

                    {shop.description && (
                      <p className="line-clamp-2 text-xs text-slate-600">
                        {shop.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      {shop.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {shop.phone}
                        </span>
                      )}
                      {shop.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {shop.address}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(isPending || isRejected) && (
                    <Link
                      to={`/admin/shops/${shop.id}`}
                      state={{ shop, fromStatus: statusFilter }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Chi tiết</span>
                    </Link>
                  )}

                  {(isPending || isBanned || isRejected) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runShopAction(
                          shop,
                          () => adminApi.approveShop(shop.id),
                          `Đã ${isBanned ? 'mở khóa' : 'duyệt'} cửa hàng "${shop.shopName}".`,
                          'Không thể duyệt/mở khóa cửa hàng.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>
                        {isBanned
                          ? 'Mở khóa'
                          : isRejected
                            ? 'Duyệt lại'
                            : 'Duyệt shop'}
                      </span>
                    </button>
                  )}

                  {isPending && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runShopAction(
                          shop,
                          () => adminApi.rejectShop(shop.id),
                          `Đã từ chối yêu cầu mở shop "${shop.shopName}".`,
                          'Không thể từ chối shop.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Từ chối</span>
                    </button>
                  )}

                  {isActive && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void runShopAction(
                          shop,
                          () => adminApi.banShop(shop.id),
                          `Đã khóa cửa hàng "${shop.shopName}".`,
                          'Không thể khóa shop.'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>Khóa shop</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              className={`h-9 min-w-9 cursor-pointer rounded px-2.5 text-xs font-semibold transition-colors ${
                idx === page
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600'
              }`}
            >
              {idx + 1}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
