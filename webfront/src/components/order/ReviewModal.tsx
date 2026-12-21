import { AlertCircle, Star, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { getApiErrorMessage } from '../../api/axiosClient';
import { reviewApi } from '../../api/reviewApi';

interface ReviewModalProps {
  orderId: number;
  productId: number;
  productName: string;
  onClose: () => void;
  onSubmitted: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Tệ',
  2: 'Không hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Tuyệt vời',
};

export function ReviewModal({
  orderId,
  productId,
  productName,
  onClose,
  onSubmitted,
}: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setErrorMsg('Vui lòng chọn số sao từ 1 đến 5.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await reviewApi.submitReview({
        orderId,
        productId,
        rating,
        comment,
      });
      onSubmitted();
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Không thể gửi đánh giá. Vui lòng thử lại.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Đánh giá sản phẩm
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          <p className="line-clamp-2 text-sm font-semibold text-slate-900">
            {productName}
          </p>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Star Picker */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">
              Chất lượng sản phẩm
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                  aria-label={`${starVal} sao`}
                >
                  <Star
                    className={`h-7 w-7 ${
                      starVal <= rating
                        ? 'fill-blue-500 text-blue-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-blue-600">
                {RATING_LABELS[rating]}
              </span>
            </div>
          </div>

          {/* Optional Comment */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nhận xét của bạn (tùy chọn)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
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
              {isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
