import { Exam, AppSettings } from "../types/exam";
import { formatExamDate, getExamTimestamps, localCalendarDay } from "./dateUtils";
let notificationPlugin:
  typeof import("@tauri-apps/plugin-notification") | null = null;
let checking = false;
async function getNotificationPlugin() {
  if (notificationPlugin) return notificationPlugin;
  if ("__TAURI_INTERNALS__" in window)
    notificationPlugin = await import("@tauri-apps/plugin-notification");
  return notificationPlugin;
}
export async function requestNotificationPermission(): Promise<boolean> {
  const plugin = await getNotificationPlugin();
  if (plugin)
    return (
      (await plugin.isPermissionGranted()) ||
      (await plugin.requestPermission()) === "granted"
    );
  if ("Notification" in window)
    return (await Notification.requestPermission()) === "granted";
  return false;
}
export async function sendDesktopNotification(
  title: string,
  body: string,
): Promise<boolean> {
  const plugin = await getNotificationPlugin();
  if (plugin) {
    if (!(await plugin.isPermissionGranted())) return false;
    plugin.sendNotification({ title, body });
    return true;
  }
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
    return true;
  }
  return false;
}

// Calendar dates keep advance reminders available all day, including after waking from sleep.
export function dueReminder(
  exam: Exam,
  settings: AppSettings,
  nowMs: number,
): number | null {
  const { startMs } = getExamTimestamps(exam);
  if (nowMs >= startMs) return null;
  const days = localCalendarDay(startMs) - localCalendarDay(nowMs);
  if (days === 7 && settings.notify7Days) return 7;
  if (days === 3 && settings.notify3Days) return 3;
  if (days === 1 && settings.notify1Day) return 1;
  if (days === 0 && settings.notifyMorning && startMs - nowMs <= 3.5 * 3600000)
    return 0;
  return null;
}
export async function checkAndSendExamNotifications(
  exams: Exam[],
  settings: AppSettings,
  updateMarkers: (markers: Record<string, number[]>) => void,
): Promise<void> {
  if (!settings.notificationsEnabled || checking) return;
  checking = true;
  try {
    const nowMs = Date.now();
    const markers = { ...settings.lastNotifiedMap };
    let modified = false;
    for (const exam of exams) {
      const marker = dueReminder(exam, settings, nowMs);
      const key = `${exam.id}:${exam.startIso}`;
      const sent = markers[key] || markers[exam.id] || [];
      if (marker === null || sent.includes(marker)) continue;
      const title =
        marker === 0
          ? "Your exam starts soon"
          : marker === 1
            ? "Your exam is tomorrow"
            : `${marker} days until your exam`;
      if (
        await sendDesktopNotification(
          `ExamDock · ${title}`,
          `${exam.courseName} (${exam.courseCode}) · ${formatExamDate(exam, { dateStyle: "medium", timeStyle: "short" })}.`,
        )
      ) {
        markers[key] = [...sent, marker];
        modified = true;
      }
    }
    if (modified) updateMarkers(markers);
  } catch (error) {
    console.warn("Could not deliver exam reminder", error);
  } finally {
    checking = false;
  }
}
