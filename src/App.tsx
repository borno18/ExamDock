import { useState, useEffect, useCallback, useRef } from "react";
import { useExams } from "./hooks/useExams";
import { useCountdown } from "./hooks/useCountdown";
import { useTheme } from "./hooks/useTheme";
import { loadSettings, saveSettings } from "./lib/storage";
import { AppSettings } from "./types/exam";
import { checkAndSendExamNotifications } from "./lib/notifications";
import { CompactWidget } from "./components/CompactWidget";
import { ExpandedDashboard } from "./components/ExpandedDashboard";
import { SettingsPanel } from "./components/SettingsPanel";
import { fitWindow } from "./lib/windowBounds";

const COMPACT_WIDTH = 240;
const COMPACT_HEIGHT = 76;
const EXPANDED_WIDTH = 460;
const EXPANDED_HEIGHT = 780;

export default function App() {
  const { exams, loading, addExam, editExam, deleteExam, clearExams } =
    useExams();
  const { nextExam, countdown, completedCount, totalCount, nowMs } =
    useCountdown(exams);

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [viewMode, setViewMode] = useState<"compact" | "expanded">("compact");
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [windowError, setWindowError] = useState("");
  const isDesktop = "__TAURI_INTERNALS__" in window;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Resize Tauri window when viewMode changes
  const updateWindowSize = useCallback(async (mode: "compact" | "expanded") => {
    try {
      if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
        const {
          LogicalSize,
          LogicalPosition,
          getCurrentWindow,
          currentMonitor,
        } = await import("@tauri-apps/api/window");
        const win = getCurrentWindow();
        const monitor = await currentMonitor();
        const desired =
          mode === "compact"
            ? { width: COMPACT_WIDTH, height: COMPACT_HEIGHT }
            : { width: EXPANDED_WIDTH, height: EXPANDED_HEIGHT };
        const position = await win.outerPosition();
        const workArea = monitor
          ? {
              x: monitor.workArea.position.x / monitor.scaleFactor,
              y: monitor.workArea.position.y / monitor.scaleFactor,
              width: monitor.workArea.size.width / monitor.scaleFactor,
              height: monitor.workArea.size.height / monitor.scaleFactor,
            }
          : null;
        const fitted = workArea
          ? fitWindow(
              desired,
              position.toLogical(monitor!.scaleFactor),
              workArea,
            )
          : null;
        // Clear constraints before resizing to avoid Windows DPI size clamping.
        await win.setResizable(true);
        await win.setMinSize(null);
        await win.setMaxSize(null);
        await win.setSize(
          new LogicalSize(
            fitted?.width ?? desired.width,
            fitted?.height ?? desired.height,
          ),
        );
        if (fitted)
          await win.setPosition(new LogicalPosition(fitted.x, fitted.y));
        if (mode === "expanded") {
          await win.setMinSize(
            new LogicalSize(
              Math.min(380, fitted?.width ?? 380),
              Math.min(500, fitted?.height ?? 500),
            ),
          );
          await win.setMaxSize(
            new LogicalSize(
              Math.min(700, (workArea?.width ?? 716) - 16),
              Math.min(900, (workArea?.height ?? 916) - 16),
            ),
          );
        }
        await win.setResizable(mode === "expanded");
      }
    } catch (err) {
      console.warn("Could not resize Tauri window", err);
    }
  }, []);

  // Load settings on startup
  useEffect(() => {
    loadSettings().then(async (s) => {
      setSettings(s);
      const initialMode = s.viewMode || "compact";
      setViewMode(initialMode);
      await updateWindowSize(initialMode);

      // Apply always-on-top initial setting
      if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
        import("@tauri-apps/api/window").then(({ getCurrentWindow }) => {
          getCurrentWindow()
            .setAlwaysOnTop(s.alwaysOnTop)
            .catch(() => {});
        });
      }
    });
  }, [updateWindowSize]);

  // Theme hook
  useTheme(settings?.theme || "dark");

  const handleSwitchMode = async (newMode: "compact" | "expanded") => {
    setViewMode(newMode);
    await updateWindowSize(newMode);
    if (settings) {
      const updated = { ...settings, viewMode: newMode };
      setSettings(updated);
      await saveSettings(updated);
    }
  };

  const handleClose = async () => {
    try {
      if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        // Hide window so it remains running in system tray
        await getCurrentWindow().hide();
      } else {
        window.close();
      }
    } catch (err) {
      console.warn("Could not minimize to system tray", err);
    }
  };

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleOpenSettings = async () => {
    if (viewMode === "compact") await handleSwitchMode("expanded");
    setSettingsOpen(true);
  };

  const handlePin = async () => {
    if (!settings) return;
    try {
      if (isDesktop) {
        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        await getCurrentWindow().setAlwaysOnTop(!settings.alwaysOnTop);
      }
      await handleUpdateSettings({
        ...settings,
        alwaysOnTop: !settings.alwaysOnTop,
      });
      setWindowError("");
    } catch {
      setWindowError("Could not pin the widget. Please try again.");
    }
  };

  // Notification checker loop (runs every 60s)
  useEffect(() => {
    if (!settings || !exams.length) return;

    const updateMarkers = (markers: Record<string, number[]>) => {
      const current = settingsRef.current;
      if (!current) return;
      const updated = { ...current, lastNotifiedMap: markers };
      setSettings(updated);
      void saveSettings(updated);
    };
    void checkAndSendExamNotifications(exams, settings, updateMarkers);

    const interval = setInterval(() => {
      void checkAndSendExamNotifications(
        exams,
        settingsRef.current || settings,
        updateMarkers,
      );
    }, 60000);

    return () => clearInterval(interval);
  }, [exams, settings]);

  if (loading || !settings) {
    return (
      <div className="w-full h-full flex items-center justify-center p-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <span>Loading ExamDock...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={isDesktop ? "h-full" : "browser-preview"}>
      <div
        className={`app-frame ${viewMode === "expanded" ? "is-expanded" : ""}`}
      >
        {windowError && (
          <div role="alert" className="form-error">
            {windowError}
          </div>
        )}
        {viewMode === "compact" ? (
          <CompactWidget
            nextExam={nextExam}
            countdown={countdown}
            totalCount={totalCount}
            settings={settings}
            onExpand={() => handleSwitchMode("expanded")}
            onClose={handleClose}
          />
        ) : (
          <ExpandedDashboard
            exams={exams}
            nextExam={nextExam}
            countdown={countdown}
            completedCount={completedCount}
            totalCount={totalCount}
            settings={settings}
            nowMs={nowMs}
            onCollapse={() => handleSwitchMode("compact")}
            onOpenSettings={handleOpenSettings}
            onPin={handlePin}
            onClose={handleClose}
            onAddExam={addExam}
            onEditExam={editExam}
            onDeleteExam={deleteExam}
          />
        )}

        {/* Settings Modal */}
        <SettingsPanel
          isOpen={settingsOpen}
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={handleUpdateSettings}
          onClearExams={clearExams}
        />
      </div>
    </div>
  );
}
