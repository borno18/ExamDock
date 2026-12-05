import React from 'react';

interface ProgressIndicatorProps {
  completed: number;
  total: number;
  showBar?: boolean;
  className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  completed,
  total,
  showBar = false,
  className = ''
}) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium">
          {completed} of {total} exams completed
        </span>
        {showBar && (
          <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            {percentage}%
          </span>
        )}
      </div>

      {showBar && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  );
};
