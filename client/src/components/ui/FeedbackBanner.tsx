import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, Loader2 } from 'lucide-react';

interface BannerProps {
  variant?: 'error' | 'success' | 'warning' | 'info';
  message: string;
  onDismiss?: () => void;
}

export const FeedbackBanner: React.FC<BannerProps> = ({
  variant = 'info',
  message,
  onDismiss,
}) => {
  const styles = {
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-[#E8F2FC] border-[#C5DDF7] text-[#0B2545]',
  };

  const icons = {
    error: <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />,
    success: <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />,
    warning: <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />,
    info: <Info className="w-4 h-4 shrink-0 text-[#1D4578]" />,
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${styles[variant]}`}
      role="status"
    >
      <div className="flex items-center gap-2.5">
        {icons[variant]}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-medium underline opacity-75 hover:opacity-100 cursor-pointer"
        >
          Dismiss
        </button>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Loading data...',
}) => (
  <div className="flex flex-col items-center justify-center py-14 text-slate-500 gap-3">
    <Loader2 className="w-7 h-7 animate-spin text-[#10B981]" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#F8FBFF] rounded-2xl border border-dashed border-[#CBDDF2]">
    <div className="w-12 h-12 rounded-2xl bg-[#E8F2FC] text-[#0B2545] flex items-center justify-center mb-3">
      {icon}
    </div>
    <h4 className="text-sm font-bold text-[#0B2545]">{title}</h4>
    <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
