import React from 'react';

export const GradeBadge: React.FC<{ grade: 'A' | 'B' | 'C' | 'D' | 'E'; score?: number }> = ({
  grade,
  score,
}) => {
  const styles: Record<string, string> = {
    A: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    B: 'bg-sky-50 text-sky-700 border-sky-200',
    C: 'bg-amber-50 text-amber-700 border-amber-200',
    D: 'bg-orange-50 text-orange-700 border-orange-200',
    E: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[grade] || styles.C}`}
    >
      <span>Grade {grade}</span>
      {score !== undefined && <span className="opacity-80">({score}/100)</span>}
    </span>
  );
};

export const MarkerStatusBadge: React.FC<{
  status: 'normal' | 'low' | 'high' | 'uncertain';
}> = ({ status }) => {
  const styles: Record<string, string> = {
    normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    low: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-rose-50 text-rose-700 border-rose-200',
    uncertain: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const labels: Record<string, string> = {
    normal: 'Within Range',
    low: 'Below Range',
    high: 'Above Range',
    uncertain: 'Needs Review',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
};
