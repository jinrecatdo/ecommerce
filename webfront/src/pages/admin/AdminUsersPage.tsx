import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Search,
  Trash2,
  Unlock,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import type { AdminUser } from '../../types/admin';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(0);
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'' | 'true' | 'false'>('');
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  const requestKey = `${roleFilter}|${activeFilter}|${keyword}|${page}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    adminApi
      .getUsers({
        keyword,
        role: roleFilter,
        isActive: activeFilter,
        page,
        size: 10,
      })
      .then((res) => {
        if (isCancelled) return;
        setUsers(res.content);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải danh sách người dùng.')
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
  }, [roleFilter, activeFilter, keyword, page, requestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const handleToggleStatus = async (targetUser: AdminUser) => {
    const currentActive = targetUser.isActive ?? targetUser.active ?? true;
    const nextActive = !currentActive;
    try {
      setBusyUserId(targetUser.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.updateUserStatus(targetUser.id, nextActive);
      setActionMsg(
        `Đã ${nextActive ? 'kích hoạt' : 'vô hiệu hóa'} tài khoản "${targetUser.username}".`
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể cập nhật trạng thái tài khoản.')
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (targetUser: AdminUser) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa tài khoản "${targetUser.username}" không?`
      )
    ) {
      return;
    }

    try {
      setBusyUserId(targetUser.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.deleteUser(targetUser.id);
      setActionMsg(`Đã xóa tài khoản "${targetUser.username}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể xóa tài khoản người dùng.')
      );
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-4">
      <AdminNav activeTab="users" />

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(0);
              setRoleFilter(e.target.value);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tất cả vai trò</option>
            <option value="BUYER">BUYER</option>
            <option value="SELLER">SELLER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => {
              setPage(0);
              setActiveFilter(e.target.value as '' | 'true' | 'false');
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Mọi trạng thái</option>
            <option value="true">Đang hoạt động</option>
            <option value="false">Đã vô hiệu hóa</option>
          </select>
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm username, email, tên..."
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

      {/* Users Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
          <div className="col-span-4">Người dùng</div>
          <div className="col-span-2 text-center">Vai trò</div>
          <div className="col-span-2 text-center">Trạng thái</div>
          <div className="col-span-4 text-right">Thao tác</div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Users className="h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Không tìm thấy người dùng nào
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {users.map((u) => {
              const active = u.isActive ?? u.active ?? true;
              const isBusy = busyUserId === u.id;
              const isAdminRole = (u.role || '').toUpperCase().includes('ADMIN');

              return (
                <div
                  key={u.id}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-12"
                >
                  <div className="flex items-center gap-3 md:col-span-4">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-blue-600 text-white">
                          <UserIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {u.username}{' '}
                        {u.fullName && (
                          <span className="text-xs font-normal text-slate-500">
                            ({u.fullName})
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-2 md:text-center">
                    <span className="inline-flex rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                      {u.role}
                    </span>
                  </div>

                  <div className="md:col-span-2 md:text-center">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-red-200 bg-red-50 text-red-600'
                      }`}
                    >
                      {active ? 'Hoạt động' : 'Bị khóa'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 md:col-span-4">
                    <Link
                      to={`/admin/users/${u.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Chi tiết</span>
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(u)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 ${
                        active
                          ? 'bg-slate-950 hover:bg-red-600'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {active ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Vô hiệu hóa</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3.5 w-3.5" />
                          <span>Kích hoạt</span>
                        </>
                      )}
                    </button>

                    {!active && !isAdminRole && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteUser(u)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
