import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Upload, X } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getApiErrorMessage } from '../../api/axiosClient';
import { sellerProductApi } from '../../api/sellerProductApi';
import type { Category } from '../../types/category';

const createProductSchema = z.object({
  categoryId: z.coerce.number().min(1, 'Vui lòng chọn danh mục'),
  name: z.string().min(2, 'Tên sản phẩm tối thiểu 2 ký tự'),
  description: z.string().min(5, 'Vui lòng nhập mô tả sản phẩm'),
  price: z.coerce.number().min(1000, 'Giá tối thiểu 1.000₫'),
  stockQuantity: z.coerce.number().min(0, 'Tồn kho không hợp lệ'),
  isActive: z.boolean(),
});

type CreateProductFormInput = z.input<typeof createProductSchema>;
type CreateProductFormValues = z.output<typeof createProductSchema>;

interface CreateProductModalProps {
  categories: Category[];
  onClose: () => void;
  onCreated: () => void;
}

export function CreateProductModal({
  categories,
  onClose,
  onCreated,
}: CreateProductModalProps) {
  const [primaryImage, setPrimaryImage] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormInput, unknown, CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      categoryId: categories[0]?.id ?? 1,
      isActive: true,
      stockQuantity: 10,
      price: 100000,
    },
  });

  const handlePrimaryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPrimaryImage(file);
  };

  const onSubmit = async (values: CreateProductFormValues) => {
    if (!primaryImage) {
      setServerError('Vui lòng chọn ảnh chính cho sản phẩm.');
      return;
    }

    try {
      setServerError(null);
      await sellerProductApi.createProduct({
        categoryId: values.categoryId,
        name: values.name,
        description: values.description,
        price: values.price,
        stockQuantity: values.stockQuantity,
        isActive: values.isActive,
        primaryImage,
      });
      onCreated();
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, 'Không thể thêm sản phẩm mới. Vui lòng thử lại.')
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-slate-950 px-5 py-4 text-white">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Thêm sản phẩm mới
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-5">
          {serverError && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Danh mục
              </label>
              <select
                {...register('categoryId')}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))
                ) : (
                  <option value={1}>Danh mục #1</option>
                )}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tên sản phẩm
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Giá bán (VNĐ)
              </label>
              <input
                type="number"
                {...register('price')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Số lượng tồn kho
              </label>
              <input
                type="number"
                {...register('stockQuantity')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              {errors.stockQuantity && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.stockQuantity.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả sản phẩm
            </label>
            <textarea
              rows={3}
              {...register('description')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ảnh chính
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-blue-300 bg-blue-50/40 px-3 py-3 text-xs font-medium text-blue-700 hover:bg-blue-50">
              <Upload className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {primaryImage ? primaryImage.name : 'Chọn ảnh chính'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePrimaryChange}
                className="hidden"
              />
            </label>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              {...register('isActive')}
              className="h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            <span>Hiển thị bán ngay sau khi tạo</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-md bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Đang tạo...' : 'Lưu sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
