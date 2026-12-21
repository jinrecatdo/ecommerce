import type { OrderStatus } from '../../types/order';

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  SHIPPING: {
    label: 'Đang giao hàng',
    className: 'bg-slate-950 text-white border-slate-950',
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    className: 'bg-blue-600 text-white border-blue-600',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'bg-slate-100 text-slate-500 border-slate-200',
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status] ?? {
    label: status,
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
