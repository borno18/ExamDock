import React from 'react';
import { CountdownResult } from '../types/exam';

interface CountdownProps {
  countdown: CountdownResult;
  format?: 'full' | 'compact';
  showSeconds?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Countdown: React.FC<CountdownProps> = ({
  countdown,
  format = 'full',
  showSeconds = false,
  className = '',
  size = 'md'
}) => {
  const { days, hours, minutes, seconds, status } = countdown;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (status === 'completed') {
    return (
      <div className={`flex items-center gap-2 font-medium text-emerald-500 dark:text-emerald-400 ${className}`}>
        <span>Completed</span>
      </div>
    );
  }

  if (status === 'in-progress') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
        </span>
        <span className="font-semibold text-rose-500 dark:text-rose-400 tracking-wide">
          Exam In Progress ({pad(hours)}h {pad(minutes)}m {pad(seconds)}s left)
        </span>
      </div>
    );
  }

  // Format styles based on size
  const digitStyle =
    size === 'sm'
      ? 'text-xs font-semibold'
      : size === 'lg'
      ? 'text-2xl font-bold tracking-tight'
      : 'text-sm font-semibold tracking-tight';

  const labelStyle =
    size === 'sm'
      ? 'text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 ml-0.5'
      : size === 'lg'
      ? 'text-xs font-medium text-slate-400 dark:text-slate-400 ml-1'
      : 'text-[11px] font-medium text-slate-400 dark:text-slate-500 ml-0.5';

  const colonStyle =
    size === 'lg'
      ? 'text-slate-300 dark:text-slate-600 font-light mx-1'
      : 'text-slate-300 dark:text-slate-600 font-normal mx-0.5';

  if (format === 'compact') {
    return (
      <div className={`inline-flex items-baseline font-mono tabular-nums ${className}`}>
        <span className={digitStyle}>{pad(days)}<span className={labelStyle}>d</span></span>
        <span className={colonStyle}>:</span>
        <span className={digitStyle}>{pad(hours)}<span className={labelStyle}>h</span></span>
        <span className={colonStyle}>:</span>
        <span className={digitStyle}>{pad(minutes)}<span className={labelStyle}>m</span></span>
        {showSeconds && (
          <>
            <span className={colonStyle}>:</span>
            <span className={digitStyle}>{pad(seconds)}<span className={labelStyle}>s</span></span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center font-mono tabular-nums select-none ${className}`}>
      <div className="flex items-baseline">
        <span className={digitStyle}>{pad(days)}</span>
        <span className={labelStyle}>Days</span>
      </div>
      <span className={colonStyle}>:</span>
      <div className="flex items-baseline">
        <span className={digitStyle}>{pad(hours)}</span>
        <span className={labelStyle}>Hours</span>
      </div>
      <span className={colonStyle}>:</span>
      <div className="flex items-baseline">
        <span className={digitStyle}>{pad(minutes)}</span>
        <span className={labelStyle}>Minutes</span>
      </div>
      {showSeconds && (
        <>
          <span className={colonStyle}>:</span>
          <div className="flex items-baseline">
            <span className={digitStyle}>{pad(seconds)}</span>
            <span className={labelStyle}>Sec</span>
          </div>
        </>
      )}
    </div>
  );
};
