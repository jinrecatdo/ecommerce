import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'light' | 'dark';
}

export function Logo({ variant = 'light' }: LogoProps) {
  const isLight = variant === 'light';

  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 select-none group"
      aria-label="BlueMarket Trang chủ"
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-transform group-hover:scale-105 ${
          isLight
            ? 'bg-white text-blue-600'
            : 'bg-blue-600 text-white'
        }`}
      >
        <ShoppingBag className="h-6 w-6 stroke-[2.2]" />
      </div>
      <span
        className={`text-xl font-extrabold tracking-tight leading-none ${
          isLight ? 'text-white' : 'text-slate-950'
        }`}
      >
        Blue<span className={isLight ? 'text-blue-100' : 'text-blue-600'}>Market</span>
      </span>
    </Link>
  );
}
