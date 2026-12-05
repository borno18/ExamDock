import { CSSProperties, MouseEvent, ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Pin,
  Settings2,
  X,
} from "lucide-react";
import { AppSettings, CountdownResult, Exam } from "../types/exam";

export async function dragWindow(event: MouseEvent) {
  if (
    event.button !== 0 ||
    (event.target as HTMLElement).closest("button, input, select, a")
  )
    return;
  if ("__TAURI_INTERNALS__" in window) {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().startDragging().catch(console.warn);
  }
}
export const accentColors = {
  rose: "#e9a49d",
  blue: "#9ebee8",
  green: "#b5cbb0",
  amber: "#e2c187",
  purple: "#c4afe2",
  teal: "#8fc9be",
};
export function surfaceStyle(
  settings: AppSettings,
  exam?: Exam | null,
): CSSProperties {
  return {
    "--surface-alpha": settings.widgetOpacity / 100,
    "--course-accent": accentColors[exam?.accent || "green"],
  } as CSSProperties;
}
export function IconButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      className="icon-button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
export function WidgetHeader({
  expanded,
  settings,
  onMode,
  onSettings,
  onClose,
  onPin,
}: {
  expanded?: boolean;
  settings: AppSettings;
  onMode: () => void;
  onSettings: () => void;
  onClose: () => void;
  onPin: () => void;
}) {
  return (
    <header className="widget-header" onMouseDown={dragWindow}>
      <div className="wordmark">
        <BookOpen size={16} strokeWidth={1.7} />
        <span>
          examdock<span className="wordmark-dot">.</span>
        </span>
      </div>
      <nav aria-label="Widget controls">
        <IconButton
          label={settings.alwaysOnTop ? "Unpin from top" : "Pin on top"}
          pressed={settings.alwaysOnTop}
          onClick={onPin}
        >
          <Pin size={14} />
        </IconButton>
        <IconButton label="Settings" onClick={onSettings}>
          <Settings2 size={15} />
        </IconButton>
        <IconButton
          label={expanded ? "Collapse to widget" : "Open full schedule"}
          onClick={onMode}
        >
          {expanded ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
        </IconButton>
        <IconButton label="Hide to system tray" onClick={onClose}>
          <X size={16} />
        </IconButton>
      </nav>
    </header>
  );
}
export function CountdownDigits({
  countdown,
  compact,
  format,
}: {
  countdown: CountdownResult;
  compact?: boolean;
  format: AppSettings["countdownFormat"];
}) {
  const values: [number, string][] =
    countdown.status === "in-progress"
      ? [
          [countdown.hours, "hours"],
          [countdown.minutes, "minutes"],
          [countdown.seconds, "seconds"],
        ]
      : [
          [countdown.days, "days"],
          [countdown.hours, "hours"],
          [countdown.minutes, "minutes"],
          ...(!compact
            ? [[countdown.seconds, "seconds"] as [number, string]]
            : []),
        ];
  return (
    <div
      className={`countdown-digits ${compact ? "small-digits" : ""}`}
      role="timer"
      aria-label={countdown.formatted}
    >
      {values.map(([value, label]) => (
        <div className="digit-unit" key={label}>
          <span className="digit">{String(value).padStart(2, "0")}</span>
          <span className="digit-label">
            {format === "compact" ? label[0] : label}
          </span>
        </div>
      ))}
    </div>
  );
}
export function ScheduleProgress({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  return (
    <div className="schedule-progress">
      <div className="progress-copy">
        <span>Exam progress</span>
        <span>
          <strong>{completed}</strong> / {total} completed
        </span>
      </div>
      <div
        className="progress-segments"
        role="progressbar"
        aria-label="Completed exams"
        aria-valuenow={completed}
        aria-valuemin={0}
        aria-valuemax={total || 1}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < completed ? "done" : ""} />
        ))}
      </div>
    </div>
  );
}
