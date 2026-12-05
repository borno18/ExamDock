import { Exam, ExamStatus, CountdownResult } from '../types/exam';

export function localDateInput(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function localTimeInput(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatExamDate(
  exam: Exam,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(exam.startIso));
}

export function examTimeRange(exam: Exam): string {
  return `${localTimeInput(new Date(exam.startIso))}–${localTimeInput(new Date(exam.endIso))}`;
}

export function localCalendarDay(ms: number): number {
  // Compare local calendar dates without assuming each local day lasts 24 hours.
  return Date.parse(localDateInput(new Date(ms))) / 86_400_000;
}

/**
 * Parses an ISO string or returns timestamp in ms
 */
export function getExamTimestamps(exam: Exam): { startMs: number; endMs: number } {
  const startMs = new Date(exam.startIso).getTime();
  const endMs = new Date(exam.endIso).getTime();
  return { startMs, endMs };
}

/**
 * Calculates current status for a given exam
 */
export function getExamStatus(exam: Exam, nowMs: number = Date.now()): ExamStatus {
  const { startMs, endMs } = getExamTimestamps(exam);

  if (nowMs >= endMs) {
    return 'completed';
  }

  if (nowMs >= startMs && nowMs < endMs) {
    return 'in-progress';
  }

  if (localCalendarDay(startMs) === localCalendarDay(nowMs)) {
    return 'today';
  }

  return 'upcoming';
}

/**
 * Calculates countdown numbers to an exam
 */
export function calculateCountdown(exam: Exam, nowMs: number = Date.now()): CountdownResult {
  const { startMs, endMs } = getExamTimestamps(exam);
  const status = getExamStatus(exam, nowMs);

  if (status === 'completed') {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      status: 'completed',
      formatted: 'Completed',
      isPast: true
    };
  }

  // If in progress, count down to end time
  const targetMs = status === 'in-progress' ? endMs : startMs;
  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  let formatted = '';
  if (status === 'in-progress') {
    formatted = `${pad(hours)} Hours : ${pad(minutes)} Minutes Remaining`;
  } else {
    formatted = `${pad(days)} Days : ${pad(hours)} Hours : ${pad(minutes)} Minutes`;
  }

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    status,
    formatted,
    isPast: false
  };
}

/**
 * Finds the currently active or next upcoming exam from an exam list
 */
export function getNextUpcomingExam(exams: Exam[], nowMs: number = Date.now()): {
  nextExam: Exam | null;
  completedCount: number;
  totalCount: number;
} {
  if (!exams || exams.length === 0) {
    return { nextExam: null, completedCount: 0, totalCount: 0 };
  }

  // Sort exams chronologically by startIso
  const sorted = [...exams].sort((a, b) => {
    return new Date(a.startIso).getTime() - new Date(b.startIso).getTime();
  });

  let completedCount = 0;
  let nextExam: Exam | null = null;

  for (const exam of sorted) {
    const status = getExamStatus(exam, nowMs);
    if (status === 'completed') {
      completedCount++;
    } else if (!nextExam) {
      // First non-completed exam is the next active one (either in-progress, today, or upcoming)
      nextExam = exam;
    }
  }

  return {
    nextExam,
    completedCount,
    totalCount: exams.length
  };
}
