import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Save,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';
import { getApiErrorMessage } from '../../api/axiosClient';
import { categoryApi } from '../../api/categoryApi';
import { sellerProductApi } from '../../api/sellerProductApi';
import { ProductReviewsSection } from '../../components/product/ProductReviewsSection';
import type { Category } from '../../types/category';
import type { SellerProduct } from '../../types/sellerProduct';

const editProductSchema = z.object({
  categoryId: z.coerce.number().min(1, 'Vui lòng chọn danh mục'),
  name: z.string().min(2, 'Tên sản phẩm tối thiểu 2 ký tự'),
  description: z.string().min(5, 'Vui lòng nhập mô tả'),
  price: z.coerce.number().min(1000, 'Giá tối thiểu 1.000₫'),
  stockQuantity: z.coerce.number().min(0, 'Tồn kho không hợp lệ'),
  isActive: z.boolean(),
});

type EditProductFormInput = z.input<typeof editProductSchema>;
type EditProductFormValues = z.output<typeof editProductSchema>;

function extractSlotImages(product: SellerProduct | null): Record<number, string> {
  const slots: Record<number, string> = {};
  if (!product) return slots;

  const primaryFallback =
    product.primaryImageUrl || product.imageUrl || product.thumbnailUrl;
  if (primaryFallback) {
    slots[0] = primaryFallback;
  }

  if (Array.isArray(product.images)) {
    product.images.forEach((img, index) => {
      if (typeof img === 'string') {
        if (!slots[index]) slots[index] = img;
      } else if (img && typeof img === 'object') {
        const url = img.imageUrl || img.url;
        if (!url) return;
        const order = img.isPrimary
          ? 0
          : img.displayOrder ?? img.sortOrder ?? index;
        slots[order] = url;
      }
    });
  }

  return slots;
}

export function SellerProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);

  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busySlot, setBusySlot] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [settledKey, setSettledKey] = useState<string>('');
  const isLoading = settledKey !== requestKey;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditProductFormInput, unknown, EditProductFormValues>({
    resolver: zodResolver(editProductSchema),
  });

  useEffect(() => {
    categoryApi
      .getActiveCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!id || Number.isNaN(productId)) return;
    let isCancelled = false;

    sellerProductApi
      .getProductById(productId)
      .then((data) => {
        if (isCancelled) return;
        setProduct(data);
        setErrorMsg(null);
        reset({
          categoryId: data.categoryId ?? 1,
          name: data.name,
          description: data.description ?? '',
          price: data.price,
          stockQuantity: data.stockQuantity ?? data.stock ?? 0,
          isActive: data.isActive ?? data.active ?? true,
        });
      })
      .catch((err) => {
        if (isCancelled) return;
        setProduct(null);
        setErrorMsg(
          getApiErrorMessage(err, 'Không thể tải chi tiết sản phẩm của shop.')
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
  }, [id, productId, requestKey, reset]);

  const onSubmitInfo = async (values: EditProductFormValues) => {
    if (!product) return;
    try {
      setErrorMsg(null);
      setActionMsg(null);
      const updated = await sellerProductApi.updateProduct(product.id, {
        categoryId: values.categoryId,
        name: values.name,
        description: values.description,
        price: values.price,
        stockQuantity: values.stockQuantity,
        isActive: values.isActive,
      });
      setProduct(updated);
      setActionMsg('Đã cập nhật thông tin sản phẩm thành công!');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Cập nhật thông tin thất bại.'));
    }
  };

  const handleUploadSlot = async (
    order: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !product) return;

    try {
      setBusySlot(order);
      setErrorMsg(null);
      setActionMsg(null);
      await sellerProductApi.updateImageAtOrder(product.id, order, file);
      setActionMsg(
        order === 0
          ? 'Đã cập nhật ảnh chính thành công!'
          : 'Đã cập nhật ảnh phụ thành công!'
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, `Không thể cập nhật ảnh ở vị trí ${order}.`)
      );
    } finally {
      setBusySlot(null);
    }
  };

  const handleDeleteSlot = async (order: number) => {
    if (!product || order < 1) return;
    try {
      setBusySlot(order);
      setErrorMsg(null);
      setActionMsg(null);
      await sellerProductApi.deleteSecondaryImage(product.id, order);
      setActionMsg('Đã xóa ảnh phụ thành công.');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, `Không thể xóa ảnh ở vị trí ${order}.`)
      );
    } finally {
      setBusySlot(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-12 animate-pulse rounded-lg bg-white" />
        <div className="h-80 animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Không tìm thấy sản phẩm
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {errorMsg || 'Sản phẩm không thuộc shop của bạn hoặc không tồn tại.'}
        </p>
        <Link
          to="/seller/products"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại Quản lý sản phẩm</span>
        </Link>
      </div>
    );
  }

  const slotImages = extractSlotImages(product);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <Link
          to="/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Danh sách sản phẩm</span>
        </Link>
        <span className="text-xs font-semibold text-slate-500">
          Mã sản phẩm: #{product.id}
        </span>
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Edit Product Info */}
        <form
          onSubmit={handleSubmit(onSubmitInfo)}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6"
        >
          <h2 className="border-b border-slate-100 pb-2.5 text-sm font-bold text-slate-950 uppercase">
            Thông tin sản phẩm
          </h2>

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
                <option value={product.categoryId ?? 1}>
                  Danh mục #{product.categoryId ?? 1}
                </option>
              )}
            </select>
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
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                Tồn kho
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
              rows={4}
              {...register('description')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              {...register('isActive')}
              className="h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            <span>Đang mở bán</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? 'Đang lưu...' : 'Lưu thông tin'}</span>
          </button>
        </form>

        {/* Right: Image Management (0 = primary, 1..4 = secondary) */}
        <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-bold text-slate-950 uppercase">
              Quản lý hình ảnh
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[0, 1, 2, 3, 4].map((order) => {
              const imgUrl = slotImages[order];
              const isBusy = busySlot === order;

              return (
                <div
                  key={order}
                  className={`flex flex-col overflow-hidden rounded-md border ${
                    order === 0
                      ? 'border-blue-500 bg-blue-50/30'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200/80 px-2.5 py-1.5 text-[11px] font-bold">
                    <span
                      className={
                        order === 0 ? 'text-blue-700' : 'text-slate-700'
                      }
                    >
                      {order === 0 ? 'Ảnh chính' : 'Ảnh phụ'}
                    </span>
                    {order >= 1 && imgUrl && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteSlot(order)}
                        title="Xóa ảnh phụ này"
                        className="cursor-pointer text-slate-400 hover:text-red-600 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="relative aspect-square w-full bg-slate-100">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={`Ảnh ${order}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300">
                        <ShoppingBag className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  <label className="flex cursor-pointer items-center justify-center gap-1 border-t border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">
                    <Upload className="h-3 w-3" />
                    <span>{isBusy ? 'Đang tải...' : 'Đổi ảnh'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={busySlot !== null}
                      onChange={(e) => void handleUploadSlot(order, e)}
                      className="hidden"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Product Reviews */}
      <ProductReviewsSection productId={product.id} />
    </div>
  );
}
