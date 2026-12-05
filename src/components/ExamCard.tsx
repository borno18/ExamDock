import { localTimeInput } from "../lib/dateUtils";
import React, { useState } from 'react';
import { Exam, AppSettings } from '../types/exam';
import { ACCENT_CONFIG } from '../data/exams';
import { calculateCountdown } from '../lib/dateUtils';
import { Countdown } from './Countdown';
import { ExamIcon } from './Icon';
import { Calendar, Clock, Sparkles, Edit2, Trash2 } from 'lucide-react';

interface ExamCardProps {
  exam: Exam;
  isNext: boolean;
  settings: AppSettings;
  nowMs: number;
  onEdit?: (exam: Exam) => void;
  onDelete?: (id: string) => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({
  exam,
  isNext,
  settings,
  nowMs,
  onEdit,
  onDelete
}) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const countdown = calculateCountdown(exam, nowMs);
  const accent = ACCENT_CONFIG[exam.accent] || ACCENT_CONFIG.rose;

  const isCompleted = countdown.status === 'completed';
  const isInProgress = countdown.status === 'in-progress';
  const isToday = countdown.status === 'today';

  const statusBadge = () => {
    if (isCompleted) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
          Completed
        </span>
      );
    }
    if (isInProgress) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> In Progress
        </span>
      );
    }
    if (isToday) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Today
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400">
        Upcoming
      </span>
    );
  };

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className={`group relative rounded-xl transition-all duration-200 cursor-pointer overflow-hidden border
        ${isCompleted
          ? 'opacity-60 bg-slate-100/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/40'
          : isNext
          ? `bg-white dark:bg-slate-850 midnight:bg-midnight-850 shadow-md ${accent.border} ring-1 ring-offset-0 ${accent.border}`
          : 'bg-white/90 dark:bg-slate-900/60 midnight:bg-midnight-900/70 hover:bg-white dark:hover:bg-slate-850 border-slate-200/80 dark:border-slate-800/70 hover:border-slate-300 dark:hover:border-slate-700'
        }
      `}
    >
      {/* Accent left indicator stripe */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${isCompleted ? 'bg-slate-400 dark:bg-slate-700' : accent.dot}`}
      />

      <div className="p-3.5 pl-4.5">
        {/* Top line: Code, Next tag, Status */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              {exam.courseCode}
            </span>
            {isNext && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${accent.badge} ${accent.badgeText}`}>
                <Sparkles className="w-2.5 h-2.5" /> NEXT
              </span>
            )}
          </div>
          <div>{statusBadge()}</div>
        </div>

        {/* Course Title and Icon */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <h4 className={`text-sm font-bold tracking-tight ${isCompleted ? 'text-slate-500 dark:text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
            {exam.courseName}
          </h4>
          <div className={`p-1.5 rounded-lg shrink-0 ${isCompleted ? 'bg-slate-200/50 dark:bg-slate-800/50 text-slate-400' : `${accent.badge} ${accent.badgeText}`}`}>
            <ExamIcon name={exam.iconName} className="w-4 h-4" />
          </div>
        </div>

        {/* Date and Time Line */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{exam.date} ({exam.dayOfWeek})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{exam.startTime} – {exam.endTime}</span>
          </div>
        </div>

        {/* Countdown preview when not completed */}
        {!isCompleted && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Remaining:
            </span>
            <Countdown
              countdown={countdown}
              format={settings.countdownFormat}
              showSeconds={false}
              size="sm"
              className="text-slate-700 dark:text-slate-300"
            />
          </div>
        )}

        {/* Expanded Details Drawer */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-800/50">
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Start Time</p>
                <p className="font-medium text-slate-700 dark:text-slate-300">{localTimeInput(new Date(exam.startIso))}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">End Time</p>
                <p className="font-medium text-slate-700 dark:text-slate-300">{localTimeInput(new Date(exam.endIso))}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Accurate Countdown</p>
                <Countdown
                  countdown={countdown}
                  format="full"
                  showSeconds={true}
                  size="sm"
                  className="mt-0.5 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Edit / Delete actions */}
            {(onEdit || onDelete) && (
              <div className="flex justify-end gap-2 pt-1">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(exam);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-slate-200/60 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete exam "${exam.courseName}"?`)) {
                        onDelete(exam.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
