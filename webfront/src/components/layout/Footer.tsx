import { ShieldCheck, ShoppingBag, Truck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-12 border-t-4 border-blue-600 bg-white text-slate-700">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-3">
        <div className="flex items-center justify-center gap-3 sm:justify-start">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-950">BlueMarket</p>
            <p className="text-xs text-slate-500">Nền tảng uy tín</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Hàng chính hãng
            </p>
            <p className="text-xs text-slate-500">Sản phẩm chính hãng</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 sm:justify-end">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Giao hàng siêu tốc
            </p>
            <p className="text-xs text-slate-500">Giao hàng miễn phí</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
