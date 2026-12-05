import { useState } from "react";
import {
  Bell,
  BellOff,
  Check,
  ChevronDown,
  Clock3,
  Pencil,
  Plus,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { Exam, CountdownResult, AppSettings } from "../types/exam";
import { examTimeRange, formatExamDate, getExamStatus } from "../lib/dateUtils";
import { ExamModal } from "./ExamModal";
import {
  accentColors,
  CountdownDigits,
  IconButton,
  ScheduleProgress,
  surfaceStyle,
  WidgetHeader,
} from "./WidgetChrome";

interface ExpandedDashboardProps {
  exams: Exam[];
  nextExam: Exam | null;
  countdown: CountdownResult | null;
  completedCount: number;
  totalCount: number;
  settings: AppSettings;
  nowMs: number;
  onCollapse: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
  onPin: () => void;
  onAddExam: (exam: Exam) => void;
  onEditExam: (exam: Exam) => void;
  onDeleteExam: (id: string) => void;
}
export function ExpandedDashboard(props: ExpandedDashboardProps) {
  const {
    exams,
    nextExam,
    countdown,
    completedCount,
    totalCount,
    settings,
    nowMs,
    onCollapse,
    onOpenSettings,
    onClose,
    onPin,
    onAddExam,
    onEditExam,
    onDeleteExam,
  } = props;
  const [editor, setEditor] = useState<Exam | "new" | null>(null);
  const [filter, setFilter] = useState<"all" | "remaining">("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const sorted = [...exams].sort(
    (a, b) => Date.parse(a.startIso) - Date.parse(b.startIso),
  );
  const visible = sorted.filter(
    (exam) => filter === "all" || getExamStatus(exam, nowMs) !== "completed",
  );
  return (
    <section
      className="widget-shell expanded-shell"
      style={surfaceStyle(settings, nextExam)}
    >
      <WidgetHeader
        expanded
        settings={settings}
        onMode={onCollapse}
        onSettings={onOpenSettings}
        onClose={onClose}
        onPin={onPin}
      />
      <div className="dashboard-scroll">
        {nextExam && countdown ? (
          <section className="next-exam">
            <div className="hero-status">
              <span className={`status-dot ${countdown.status}`} />
              <span>
                {countdown.status === "in-progress"
                  ? "Exam in progress · time remaining"
                  : countdown.status === "today"
                    ? "Your exam starts today"
                    : "Your next exam starts in"}
              </span>
              <span className="course-symbol">
                {String(
                  sorted.findIndex((e) => e.id === nextExam.id) + 1,
                ).padStart(2, "0")}{" "}
                / {String(totalCount).padStart(2, "0")}
              </span>
            </div>
            <CountdownDigits
              countdown={countdown}
              format={settings.countdownFormat}
            />
            <h1>{nextExam.courseName}</h1>
            <p className="hero-code">{nextExam.courseCode}</p>
            <div className="hero-details">
              <span>
                <CalendarDays size={14} />
                {formatExamDate(nextExam, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <span>
                <Clock3 size={14} />
                {examTimeRange(nextExam)}
              </span>
            </div>
          </section>
        ) : (
          <section className="finished-state">
            <Check size={32} />
            <h1>
              {totalCount
                ? "All exams completed"
                : "No exams scheduled"}
            </h1>
            <p>
              {totalCount
                ? "Add an exam to start a new countdown."
                : "Add your first exam to start the countdown."}
            </p>
            <button className="primary-button" onClick={() => setEditor("new")}>
              <Plus size={15} />
              Add an exam
            </button>
          </section>
        )}
        <ScheduleProgress completed={completedCount} total={totalCount} />
        <section className="schedule-section" aria-label="Examination schedule">
          <div className="section-heading">
            <h2>
              Your schedule <span>{totalCount}</span>
            </h2>
            <button className="text-button" onClick={() => setEditor("new")}>
              <Plus size={14} />
              Add exam
            </button>
          </div>
          <div className="schedule-toolbar">
            <div className="segmented-control" aria-label="Filter exams">
              <button
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All exams
              </button>
              <button
                aria-pressed={filter === "remaining"}
                onClick={() => setFilter("remaining")}
              >
                Remaining
              </button>
            </div>
            <span>Local time</span>
          </div>
          <div className="exam-list">
            {visible.map((exam) => {
              const status = getExamStatus(exam, nowMs);
              const active = exam.id === nextExam?.id;
              const open = selected === exam.id;
              return (
                <article
                  key={exam.id}
                  className={`agenda-item ${active ? "is-next" : ""} ${status === "completed" ? "is-complete" : ""}`}
                >
                  <button
                    className="agenda-row"
                    aria-expanded={open}
                    onClick={() => {
                      setSelected(open ? null : exam.id);
                      setDeleting(null);
                    }}
                  >
                    <span className="date-tile">
                      <span>{formatExamDate(exam, { month: "short" })}</span>
                      <strong>{formatExamDate(exam, { day: "2-digit" })}</strong>
                    </span>
                    <span className="agenda-course">
                      <span className="agenda-title">{exam.courseName}</span>
                      <span className="agenda-meta">
                        {formatExamDate(exam, { weekday: "short" })} ·{" "}
                        {examTimeRange(exam)}
                        {active && (
                          <span className="next-label">
                            {status === "in-progress" ? "Live" : "Next up"}
                          </span>
                        )}
                      </span>
                    </span>
                    {status === "completed" ? (
                      <Check size={16} />
                    ) : (
                      <span
                        className="course-dot"
                        style={{ background: accentColors[exam.accent] }}
                      />
                    )}
                    <ChevronDown
                      size={13}
                      className={open ? "chevron open" : "chevron"}
                    />
                  </button>
                  {open && (
                    <div className="agenda-expanded">
                      <p>
                        {exam.courseCode}{" "}
                        <span>
                          ·{" "}
                          {Math.round(
                            ((Date.parse(exam.endIso) -
                              Date.parse(exam.startIso)) /
                              3600000) *
                              10,
                          ) / 10}{" "}
                          hour exam
                        </span>
                      </p>
                      <div className="agenda-actions">
                        <button
                          className="text-button"
                          onClick={() => setEditor(exam)}
                        >
                          <Pencil size={13} />
                          Edit exam
                        </button>
                        {deleting === exam.id ? (
                          <>
                            <span>Remove exam?</span>
                            <button
                              className="text-button danger"
                              onClick={() => {
                                onDeleteExam(exam.id);
                                setDeleting(null);
                              }}
                            >
                              Remove
                            </button>
                            <button
                              className="text-button"
                              onClick={() => setDeleting(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <IconButton
                            label={`Delete ${exam.courseName}`}
                            onClick={() => setDeleting(exam.id)}
                          >
                            <Trash2 size={14} />
                          </IconButton>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
            {!visible.length && (
              <p className="empty-list">
                {totalCount
                  ? "Nothing left on the list. You’re all done."
                  : "Your exam schedule will appear here."}
              </p>
            )}
          </div>
        </section>
      </div>
      <footer className="dashboard-footer">
        <button onClick={onOpenSettings}>
          {settings.notificationsEnabled ? (
            <Bell size={13} />
          ) : (
            <BellOff size={13} />
          )}
          Reminders {settings.notificationsEnabled ? "on" : "off"}
        </button>
      </footer>
      <ExamModal
        isOpen={editor !== null}
        exam={editor === "new" ? null : editor}
        onClose={() => setEditor(null)}
        onSave={(exam) => {
          if (editor === "new") onAddExam(exam);
          else onEditExam(exam);
        }}
      />
    </section>
  );
}
