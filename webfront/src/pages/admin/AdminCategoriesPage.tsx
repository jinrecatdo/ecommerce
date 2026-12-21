import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Edit3,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { adminApi } from '../../api/adminApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { AdminNav } from '../../components/admin/AdminNav';
import type { Category } from '../../types/category';

const categoryFormSchema = z.object({
  name: z.string().min(2, 'Tên danh mục tối thiểu 2 ký tự'),
  iconUrl: z.string().optional(),
  sortOrder: z.coerce.number().int().min(0, 'Thứ tự phải >= 0'),
  isActive: z.boolean(),
});

type CategoryFormInput = z.input<typeof categoryFormSchema>;
type CategoryFormValues = z.output<typeof categoryFormSchema>;

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isActiveFilter, setIsActiveFilter] = useState<'' | 'true' | 'false'>(
    ''
  );
  const [keyword, setKeyword] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busyCategoryId, setBusyCategoryId] = useState<number | null>(null);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const requestKey = `${isActiveFilter}|${keyword}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      iconUrl: '',
      sortOrder: 1,
      isActive: true,
    },
  });

  useEffect(() => {
    let isCancelled = false;

    adminApi
      .getCategories({
        isActive: isActiveFilter,
        keyword,
      })
      .then((list) => {
        if (isCancelled) return;
        setCategories(list);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (isCancelled) return;
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải danh sách danh mục.')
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
  }, [isActiveFilter, keyword, requestKey]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput.trim());
  };

  const openCreateModal = () => {
    setModalError(null);
    setEditingCategory(null);
    reset({
      name: '',
      iconUrl: '',
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setModalMode('create');
  };

  const openEditModal = (cat: Category) => {
    setModalError(null);
    setEditingCategory(cat);
    reset({
      name: cat.name,
      iconUrl: cat.iconUrl || cat.imageUrl || '',
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive ?? cat.active ?? true,
    });
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingCategory(null);
    setModalError(null);
  };

  const onSubmitModal = async (values: CategoryFormValues) => {
    try {
      setModalError(null);
      setActionMsg(null);

      if (modalMode === 'create') {
        await adminApi.createCategory({
          name: values.name,
          iconUrl: values.iconUrl,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        setActionMsg(`Đã thêm danh mục "${values.name}" thành công!`);
      } else if (modalMode === 'edit' && editingCategory) {
        await adminApi.updateCategory(editingCategory.id, {
          name: values.name,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        setActionMsg(`Đã cập nhật danh mục "${values.name}" thành công!`);
      }

      closeModal();
      setReloadKey((k) => k + 1);
    } catch (err) {
      setModalError(
        getApiErrorMessage(err, 'Không thể lưu thông tin danh mục.')
      );
    }
  };

  const handleUploadImage = async (
    cat: Category,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setBusyCategoryId(cat.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.uploadCategoryImage(cat.id, file);
      setActionMsg(`Đã cập nhật ảnh cho danh mục "${cat.name}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể tải ảnh danh mục lên Cloudinary.')
      );
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleToggleStatus = async (cat: Category) => {
    const currentActive = cat.isActive ?? cat.active ?? true;
    const nextActive = !currentActive;

    try {
      setBusyCategoryId(cat.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.updateCategoryStatus(cat.id, nextActive);
      setActionMsg(
        `Đã chuyển trạng thái "${cat.name}" sang ${nextActive ? 'Hoạt động' : 'Đang ẩn'}.`
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể thay đổi trạng thái danh mục.')
      );
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleOrderChange = async (cat: Category, nextOrder: number) => {
    if (!Number.isFinite(nextOrder) || nextOrder < 0) return;
    if (nextOrder === (cat.sortOrder ?? 0)) return;

    try {
      setBusyCategoryId(cat.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.updateCategoryOrder(cat.id, nextOrder);
      setActionMsg(`Đã đổi thứ tự "${cat.name}" thành ${nextOrder}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể cập nhật thứ tự danh mục.')
      );
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${cat.name}"?`)) {
      return;
    }

    try {
      setBusyCategoryId(cat.id);
      setErrorMsg(null);
      setActionMsg(null);
      await adminApi.deleteCategory(cat.id);
      setActionMsg(`Đã xóa danh mục "${cat.name}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa danh mục.'));
    } finally {
      setBusyCategoryId(null);
    }
  };

  return (
    <div className="space-y-4">
      <AdminNav activeTab="categories" />

      {/* Filters + Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={isActiveFilter}
            onChange={(e) =>
              setIsActiveFilter(e.target.value as '' | 'true' | 'false')
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="true">Đang hoạt động</option>
            <option value="false">Đang ẩn</option>
          </select>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative w-52 sm:w-64">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm tên danh mục..."
                className="w-full rounded-md border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600"
            >
              Tìm
            </button>
          </form>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm danh mục</span>
        </button>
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

      {/* Categories Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-600 md:grid">
          <div className="col-span-5">Danh mục</div>
          <div className="col-span-2 text-center">Thứ tự</div>
          <div className="col-span-2 text-center">Trạng thái</div>
          <div className="col-span-3 text-right">Thao tác</div>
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
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <LayoutGrid className="h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Chưa có danh mục nào
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((cat) => {
              const thumb = cat.iconUrl || cat.imageUrl || '';
              const active = cat.isActive ?? cat.active ?? true;
              const isBusy = busyCategoryId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-12"
                >
                  {/* Name & Image Upload */}
                  <div className="flex items-center gap-3 md:col-span-5">
                    <div className="relative h-12 w-12 shrink-0">
                      <div className="h-12 w-12 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-400">
                            <LayoutGrid className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <label
                        title="Đổi ảnh danh mục"
                        className="absolute -right-1 -bottom-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-white ring-2 ring-white hover:bg-blue-600"
                      >
                        <Camera className="h-2.5 w-2.5" />
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isBusy}
                          onChange={(e) => void handleUploadImage(cat, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-slate-400">ID: #{cat.id}</p>
                    </div>
                  </div>

                  {/* Inline Sort Order */}
                  <div className="flex items-center md:col-span-2 md:justify-center">
                    <input
                      key={`${cat.id}-order-${cat.sortOrder ?? 0}`}
                      type="text"
                      inputMode="numeric"
                      defaultValue={String(cat.sortOrder ?? 0)}
                      disabled={isBusy}
                      title="Nhập thứ tự mới rồi nhấn Enter hoặc click ra ngoài"
                      onBlur={(e) => {
                        const val = Number(e.target.value.replace(/\D/g, ''));
                        void handleOrderChange(cat, val);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          (e.target as HTMLInputElement).blur();
                        }
                      }}
                      className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  {/* Status Toggle */}
                  <div className="flex items-center md:col-span-2 md:justify-center">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(cat)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        active
                          ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                          : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {active ? 'Hoạt động' : 'Đang ẩn'}
                    </button>
                  </div>

                  {/* Edit & Delete */}
                  <div className="flex items-center justify-end gap-2 md:col-span-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditModal(cat)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600 disabled:opacity-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Sửa</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(cat)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                {modalMode === 'create'
                  ? 'Thêm danh mục mới'
                  : 'Sửa thông tin danh mục'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmitModal)}
              className="space-y-4 p-5"
            >
              {modalError && (
                <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {modalMode === 'create' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Link ảnh / icon (tùy chọn)
                  </label>
                  <input
                    type="text"
                    {...register('iconUrl')}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  min={0}
                  {...register('sortOrder')}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {errors.sortOrder && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.sortOrder.message}
                  </p>
                )}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  {...register('isActive')}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                <span>Kích hoạt danh mục</span>
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-md bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Đang lưu...'
                    : modalMode === 'create'
                      ? 'Thêm danh mục'
                      : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
