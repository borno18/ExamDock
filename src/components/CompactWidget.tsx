import { ArrowUpRight, X } from "lucide-react";
import { Exam, CountdownResult, AppSettings } from "../types/exam";
import { formatExamDate } from "../lib/dateUtils";
import { dragWindow, IconButton, surfaceStyle } from "./WidgetChrome";

interface CompactWidgetProps {
  nextExam: Exam | null;
  countdown: CountdownResult | null;
  totalCount: number;
  settings: AppSettings;
  onExpand: () => void;
  onClose: () => void;
}

export function CompactWidget({ nextExam, countdown, totalCount, settings, onExpand, onClose }: CompactWidgetProps) {
  const live = countdown?.status === "in-progress";
  const units: [number, string][] = countdown
    ? [...(!live ? [[countdown.days, "d"] as [number, string]] : []), [countdown.hours, "h"], [countdown.minutes, "m"], [countdown.seconds, "s"]]
    : [];
  const description = countdown
    ? `${live ? "Ends" : "Starts"} in ${units.map(([value, unit]) => `${value}${unit}`).join(" ")}`
    : undefined;

  return <section className="widget-shell compact-shell" style={surfaceStyle(settings, nextExam)} onMouseDown={dragWindow}>
    <header className="compact-heading">
      <span className={`status-dot ${countdown?.status || ""}`} />
      <h1 title={nextExam ? `${nextExam.courseName} · ${formatExamDate(nextExam, { dateStyle: "medium", timeStyle: "short" })}` : undefined}>
        {nextExam?.courseName || (totalCount ? "All exams completed" : "No exams scheduled")}
      </h1>
      <nav aria-label="Widget controls">
        <IconButton label="Open full schedule" onClick={onExpand}><ArrowUpRight size={14} /></IconButton>
        <IconButton label="Hide to system tray" onClick={onClose}><X size={13} /></IconButton>
      </nav>
    </header>
    {countdown ? <div className="mini-countdown" role="timer" aria-label={description}>
      {live && <span className="mini-live-label">Ends in</span>}
      {units.map(([value, unit]) => <span className="mini-unit" key={unit}><span>{String(value).padStart(2, "0")}</span><small>{unit}</small></span>)}
    </div> : <button className="compact-empty-action" onClick={onExpand}>{totalCount ? "View your schedule" : "Add your first exam"}<ArrowUpRight size={12}/></button>}
  </section>;
}
