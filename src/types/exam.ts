export type ExamAccent = 'rose' | 'blue' | 'green' | 'amber' | 'purple' | 'teal';

export type ExamStatus = 'upcoming' | 'today' | 'in-progress' | 'completed';

export interface Exam {
  id: string;
  courseName: string;
  courseCode: string;
  date: string;
  dayOfWeek: string; // "Monday"
  startTime: string; // "09:30"
  endTime: string; // "11:30"
  startIso: string;
  endIso: string;
  accent: ExamAccent;
  iconName: string;
}

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  status: ExamStatus;
  formatted: string;
  isPast: boolean;
}

export type ThemeMode = 'dark' | 'light' | 'midnight' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  alwaysOnTop: boolean;
  launchAtStartup: boolean;
  countdownFormat: 'full' | 'compact';
  notificationsEnabled: boolean;
  notify7Days: boolean;
  notify3Days: boolean;
  notify1Day: boolean;
  notifyMorning: boolean;
  widgetOpacity: number; // 70 to 100
  widgetSize: 'compact' | 'normal' | 'large';
  viewMode: 'compact' | 'expanded';
  lastNotifiedMap?: Record<string, number[]>; // examId -> array of day markers already notified
}
