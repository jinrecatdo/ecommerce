import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  Trash2,
  Unlock,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import type { AdminUser } from '../../types/admin';

export function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isActing, setIsActing] = useState<boolean>(false);

  const [settledId, setSettledId] = useState<string>('');
  const isLoading = settledId !== (id ?? '');

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    adminApi
      .getUserById(id)
      .then((data) => {
        if (isCancelled) return;
        setUser(data);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setUser(null);
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải thông tin người dùng.')
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setSettledId(id);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [id]);

  const handleToggleStatus = async () => {
    if (!user) return;
    const currentActive = user.isActive ?? user.active ?? true;
    const nextActive = !currentActive;
    try {
      setIsActing(true);
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await adminApi.updateUserStatus(user.id, nextActive);
      setUser((prev) => ({
        ...(prev ?? user),
        ...updated,
        isActive: updated?.isActive ?? nextActive,
      }));
      setActionMsg(
        `Đã ${nextActive ? 'kích hoạt' : 'vô hiệu hóa'} tài khoản thành công.`
      );
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể cập nhật trạng thái tài khoản.')
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!user) return;
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa tài khoản "${user.username}" không?`
      )
    ) {
      return;
    }

    try {
      setIsActing(true);
      setErrorMsg(null);
      await adminApi.deleteUser(user.id);
      navigate('/admin/users', { replace: true });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể xóa tài khoản người dùng.')
      );
    } finally {
      setIsActing(false);
    }
  };

  const active = user?.isActive ?? user?.active ?? true;
  const isAdminRole = (user?.role || '').toUpperCase().includes('ADMIN');

  return (
    <div className="space-y-4">
      <AdminNav activeTab="users" />

      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>
        {user && (
          <span className="text-xs font-semibold text-slate-500">
            ID: #{user.id}
          </span>
        )}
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

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-lg bg-white" />
      ) : user ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-4">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="h-16 w-16 rounded-full border-2 border-blue-600 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white">
                  <UserIcon className="h-8 w-8" />
                </div>
              )}

              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  {user.fullName || user.name || user.username}
                </h2>
                <p className="text-xs text-slate-500">@{user.username}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                    <Shield className="h-3 w-3 text-blue-600" />
                    {user.role}
                  </span>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      active
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : 'border-red-200 bg-red-50 text-red-600'
                    }`}
                  >
                    {active ? 'Đang hoạt động' : 'Đã vô hiệu hóa'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isActing}
                onClick={() => void handleToggleStatus()}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                  active
                    ? 'bg-slate-950 hover:bg-red-600'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {active ? (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>Vô hiệu hóa tài khoản</span>
                  </>
                ) : (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Kích hoạt lại tài khoản</span>
                  </>
                )}
              </button>

              {!active && !isAdminRole && (
                <button
                  type="button"
                  disabled={isActing}
                  onClick={() => void handleDeleteUser()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa tài khoản</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-slate-700 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-slate-400" />
              <span>{user.phone || 'Chưa cập nhật'}</span>
            </div>
            <div className="flex items-center gap-2.5 sm:col-span-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{user.address || 'Chưa cập nhật'}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
