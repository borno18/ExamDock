import { useState, useEffect } from "react";
import { Exam, ExamAccent } from "../types/exam";
import { localDateInput, localTimeInput } from "../lib/dateUtils";
import { Dialog } from "./Dialog";
import { accentColors } from "./WidgetChrome";
function readLocalTime(date: string, time: string, storedIso?: string): Date | null {
  const previous = storedIso ? new Date(storedIso) : null;
  if (previous && localDateInput(previous) === date && localTimeInput(previous) === time) {
    return previous;
  }

  const parsed = new Date(`${date}T${time}:00`);
  // Reject nonexistent times during the spring clock change.
  return Number.isFinite(parsed.getTime()) &&
    localDateInput(parsed) === date && localTimeInput(parsed) === time
    ? parsed
    : null;
}

interface ExamModalProps {
  isOpen: boolean;
  exam: Exam | null;
  onClose: () => void;
  onSave: (exam: Exam) => void;
}
export function ExamModal({ isOpen, exam, onClose, onSave }: ExamModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [date, setDate] = useState("");
  const [start, setStart] = useState("09:30");
  const [end, setEnd] = useState("11:30");
  const [accent, setAccent] = useState<ExamAccent>("green");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!isOpen) return;
    setName(exam?.courseName || "");
    setCode(exam?.courseCode || "");
    setDate(localDateInput(exam ? new Date(exam.startIso) : new Date()));
    setStart(exam ? localTimeInput(new Date(exam.startIso)) : "09:30");
    setEnd(exam ? localTimeInput(new Date(exam.endIso)) : "11:30");
    setAccent(exam?.accent || "green");
    setError("");
  }, [exam, isOpen]);
  return (
    <Dialog
      open={isOpen}
      title={exam ? "Edit exam" : "Add an exam"}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          const actualDate = String(fields.get("date"));
          const actualStart = String(fields.get("start"));
          const actualEnd = String(fields.get("end"));
          const startDate = readLocalTime(actualDate, actualStart, exam?.startIso);
          const endDate = readLocalTime(actualDate, actualEnd, exam?.endIso);
          if (!name.trim() || !code.trim()) {
            setError("Enter a course name and code.");
            return;
          }
          if (!startDate || !endDate) {
            setError("Choose valid times in your local time zone.");
            return;
          }
          if (endDate <= startDate) {
            setError("End time must be after start time on the same day.");
            return;
          }
          onSave({
            id: exam?.id || crypto.randomUUID(),
            courseName: name.trim(),
            courseCode: code.trim(),
            date: new Intl.DateTimeFormat(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(startDate),
            dayOfWeek: new Intl.DateTimeFormat(undefined, {
              weekday: "long",
            }).format(startDate),
            startTime: actualStart,
            endTime: actualEnd,
            startIso: startDate.toISOString(),
            endIso: endDate.toISOString(),
            accent,
            iconName: exam?.iconName || "BookOpen",
          });
          onClose();
        }}
      >
        <div className="modal-body">
          <p>Enter dates and times in your device’s local time zone.</p>
          <label className="form-field">
            Course name
            <input
              autoFocus
              required
              maxLength={180}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. General Chemistry"
            />
          </label>
          <label className="form-field">
            Course code
            <input
              required
              maxLength={60}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CHEM 101"
            />
          </label>
          <label className="form-field">
            Exam date
            <input
              name="date"
              type="date"
              required
              value={date}
              onInput={(e) => setDate(e.currentTarget.value)}
            />
          </label>
          <div className="form-pair">
            <label className="form-field">
              Starts at
              <input
                name="start"
                type="time"
                required
                value={start}
                onInput={(e) => setStart(e.currentTarget.value)}
              />
            </label>
            <label className="form-field">
              Ends at
              <input
                name="end"
                type="time"
                required
                value={end}
                onInput={(e) => setEnd(e.currentTarget.value)}
              />
            </label>
          </div>
          <span className="form-field">Course color</span>
          <div className="color-options">
            {(Object.entries(accentColors) as [ExamAccent, string][]).map(
              ([key, color]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={key}
                  title={key}
                  aria-pressed={accent === key}
                  style={{ background: color }}
                  onClick={() => setAccent(key)}
                />
              ),
            )}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer className="modal-footer">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {exam ? "Save changes" : "Add exam"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
