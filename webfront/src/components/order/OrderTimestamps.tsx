import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { Order } from '../../types/order';
import { getSavedOrderTimestamps } from '../../utils/orderTimestampStorage';

function formatDateTime(value: unknown): string {
  if (!value) return '';
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value.map(
      Number
    );
    const date = new Date(year, month - 1, day, hour, minute, second);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
  }
  if (typeof value === 'number' || typeof value === 'string') {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
    return String(value);
  }
  return '';
}

export function OrderTimestamps({ order }: { order: Order }) {
  const extra = order as unknown as Record<string, unknown>;
  const saved = getSavedOrderTimestamps(order.id);
  const statusUpper = String(order.status || '').toUpperCase();

  const createdRaw =
    order.createdAt ?? order.createdDate ?? extra.created_at ?? extra.orderDate;
  const updatedRaw =
    order.updatedAt ??
    order.updatedDate ??
    order.modifiedAt ??
    extra.updated_at ??
    extra.lastModifiedDate;

  const completedRaw =
    order.completedAt ??
    order.completeAt ??
    order.finishedAt ??
    extra.completed_at ??
    extra.completedTime ??
    extra.completeTime ??
    (statusUpper === 'COMPLETED' ? updatedRaw ?? saved?.completedAt : undefined);

  const cancelledRaw =
    order.cancelledAt ??
    order.canceledAt ??
    order.cancelAt ??
    extra.cancelled_at ??
    extra.canceled_at ??
    extra.cancelledTime ??
    extra.canceledTime ??
    (statusUpper === 'CANCELLED' || statusUpper === 'CANCELED'
      ? updatedRaw ?? saved?.cancelledAt
      : undefined);

  const createdTime = formatDateTime(createdRaw);
  const completedTime = formatDateTime(completedRaw);
  const cancelledTime = formatDateTime(cancelledRaw);

  if (!createdTime && !completedTime && !cancelledTime) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
      {createdTime && (
        <div className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>
            Thời gian tạo đơn:{' '}
            <strong className="text-slate-900">{createdTime}</strong>
          </span>
        </div>
      )}

      {completedTime && (
        <div className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          <span>
            Thời gian hoàn thành:{' '}
            <strong className="text-emerald-700">{completedTime}</strong>
          </span>
        </div>
      )}

      {cancelledTime && (
        <div className="inline-flex items-center gap-1.5">
          <XCircle className="h-3.5 w-3.5 text-red-500" />
          <span>
            Thời gian hủy đơn:{' '}
            <strong className="text-red-600">{cancelledTime}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
