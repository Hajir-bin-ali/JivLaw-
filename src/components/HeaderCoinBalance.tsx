import React from 'react';
import { Coins, Plus } from 'lucide-react';
import { useI18n } from '../i18n';

interface HeaderCoinBalanceProps {
  balance: number | null;
  isAuthenticated: boolean;
  onClick: () => void;
  variant?: 'overlay' | 'surface';
  className?: string;
}

export const HeaderCoinBalance: React.FC<HeaderCoinBalanceProps> = ({
  balance,
  isAuthenticated,
  onClick,
  variant = 'surface',
  className = '',
}) => {
  const { t, fmt, formatNumber } = useI18n();

  const surfaceStyle =
    variant === 'overlay'
      ? 'bg-slate-950/55 hover:bg-slate-950/75 text-white border border-cyan-300/40 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.45)]'
      : 'holo-glass hover:bg-white/15 text-slate-900 dark:text-white border border-cyan-400/35';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        isAuthenticated
          ? fmt(
              t.common.coinBalanceTapAria || 'Saldo Coin: {balance}. Ketuk untuk Top Up Coin',
              { balance: formatNumber(balance ?? 0) }
            )
          : t.common.topUpCoinJivLaw || 'Top Up Coin JivLaw'
      }
      className={`min-h-[44px] px-3 py-1.5 rounded-2xl inline-flex items-center gap-1.5 text-xs font-semibold transition active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${surfaceStyle} ${className}`}
    >
      <Coins className="w-4 h-4 text-amber-400 shrink-0" />
      <span className="tabular-nums font-bold">
        {isAuthenticated
          ? balance === null
            ? '...'
            : formatNumber(balance)
          : t.common.coinUnit || 'Coin'}
      </span>
      <Plus className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
    </button>
  );
};
