import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'slate';
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtitle, variant = 'slate', icon }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'border-brand-500/20 shadow-brand-950/20 from-brand-600/5 to-violet-600/5 text-brand-400';
      case 'success':
        return 'border-emerald-500/20 shadow-emerald-950/20 from-emerald-600/5 to-teal-600/5 text-emerald-400';
      case 'warning':
        return 'border-amber-500/20 shadow-amber-950/20 from-amber-600/5 to-yellow-600/5 text-amber-400';
      case 'danger':
        return 'border-red-500/20 shadow-red-950/20 from-red-600/5 to-orange-600/5 text-red-400';
      case 'info':
        return 'border-cyan-500/20 shadow-cyan-950/20 from-cyan-600/5 to-blue-600/5 text-cyan-400';
      case 'slate':
      default:
        return 'border-slate-800 shadow-slate-950/20 from-slate-900/10 to-slate-950/10 text-slate-400';
    }
  };

  return (
    <div className={`p-6 bg-gradient-to-br bg-slate-900/60 backdrop-blur-xl border rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.01] ${getVariantStyles()}`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            {title}
          </span>
          <span className="text-3xl font-extrabold tracking-tight text-white">
            {value}
          </span>
          {subtitle && (
            <span className="block text-[11px] text-slate-400 mt-1">
              {subtitle}
            </span>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-slate-350">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
