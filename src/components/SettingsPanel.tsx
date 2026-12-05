import { useState } from "react";
import { Moon, Sun, Monitor, Eclipse, RotateCcw } from "lucide-react";
import { AppSettings, ThemeMode } from "../types/exam";
import { requestNotificationPermission } from "../lib/notifications";
import { Dialog } from "./Dialog";
interface SettingsPanelProps {
  isOpen: boolean;
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (settings: AppSettings) => void;
  onClearExams: () => void;
}
export function SettingsPanel({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onClearExams,
}: SettingsPanelProps) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(false);
  async function desktopSetting(
    key: "alwaysOnTop" | "launchAtStartup" | "notificationsEnabled",
    value: boolean,
  ) {
    setBusy(true);
    setError("");
    try {
      if ("__TAURI_INTERNALS__" in window) {
        if (key === "alwaysOnTop") {
          const { getCurrentWindow } = await import("@tauri-apps/api/window");
          await getCurrentWindow().setAlwaysOnTop(value);
        }
        if (key === "launchAtStartup") {
          const { enable, disable } =
            await import("@tauri-apps/plugin-autostart");
          if (value) await enable();
          else await disable();
        }
      }
      if (
        key === "notificationsEnabled" &&
        value &&
        !(await requestNotificationPermission())
      )
        throw new Error(
          "Notifications are blocked. Allow ExamDock notifications in Windows Settings, then try again.",
        );
      onUpdateSettings({ ...settings, [key]: value });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not apply this setting. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={isOpen}
      title="Make it yours"
      onClose={() => {
        setReset(false);
        setError("");
        onClose();
      }}
    >
      <div className="modal-body">
        <p>A little space on your desktop. Set it up your way.</p>
        <section className="setting-section">
          <h3>Appearance</h3>
          <div className="theme-options">
            {[
              { id: "light", label: "Daylight", Icon: Sun },
              { id: "dark", label: "Dusk", Icon: Moon },
              { id: "midnight", label: "Midnight", Icon: Eclipse },
              { id: "system", label: "System", Icon: Monitor },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                aria-pressed={settings.theme === id}
                onClick={() =>
                  onUpdateSettings({ ...settings, theme: id as ThemeMode })
                }
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
          <label className="setting-row">
            <span>Countdown labels</span>
            <select
              value={settings.countdownFormat}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  countdownFormat: e.target
                    .value as AppSettings["countdownFormat"],
                })
              }
            >
              <option value="full">Full words</option>
              <option value="compact">Short labels</option>
            </select>
          </label>
          <label className="setting-row" htmlFor="opacity">
            <span>
              Surface opacity<small>Text stays crisp and readable</small>
            </span>
            <span>{settings.widgetOpacity}%</span>
          </label>
          <input
            id="opacity"
            className="settings-range"
            type="range"
            min="70"
            max="100"
            step="5"
            value={settings.widgetOpacity}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                widgetOpacity: Number(e.target.value),
              })
            }
          />
        </section>
        <section className="setting-section">
          <h3>On your desktop</h3>
          <label className="setting-row">
            <span>
              Always on top<small>Keep ExamDock above your other windows</small>
            </span>
            <input
              type="checkbox"
              disabled={busy}
              checked={settings.alwaysOnTop}
              onChange={(e) => desktopSetting("alwaysOnTop", e.target.checked)}
            />
          </label>
          <label className="setting-row">
            <span>
              Launch at sign-in<small>Start quietly in the system tray</small>
            </span>
            <input
              type="checkbox"
              disabled={busy}
              checked={settings.launchAtStartup}
              onChange={(e) =>
                desktopSetting("launchAtStartup", e.target.checked)
              }
            />
          </label>
        </section>
        <section className="setting-section">
          <h3>Exam reminders</h3>
          <label className="setting-row">
            <span>
              Desktop notifications
              <small>ExamDock must be running to send reminders</small>
            </span>
            <input
              type="checkbox"
              disabled={busy}
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                desktopSetting("notificationsEnabled", e.target.checked)
              }
            />
          </label>
          {settings.notificationsEnabled &&
            (
              [
                "notify7Days",
                "notify3Days",
                "notify1Day",
                "notifyMorning",
              ] as const
            ).map((key, i) => (
              <label className="setting-row" key={key}>
                <span>
                  {
                    [
                      "7 days before",
                      "3 days before",
                      "1 day before",
                      "On exam day",
                    ][i]
                  }
                </span>
                <input
                  type="checkbox"
                  checked={settings[key]}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, [key]: e.target.checked })
                  }
                />
              </label>
            ))}
        </section>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <section className="setting-section">
          <button className="text-button" onClick={() => setReset(!reset)}>
            <RotateCcw size={13} />
            Clear schedule
          </button>
          {reset && (
            <div className="reset-confirm">
              This deletes every exam in your schedule.
              <div className="agenda-actions">
                <button
                  className="secondary-button"
                  onClick={() => setReset(false)}
                >
                  Cancel
                </button>
                <button
                  className="primary-button"
                  onClick={() => {
                    onClearExams();
                    setReset(false);
                  }}
                >
                  Delete all exams
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
      <footer className="modal-footer">
        <button className="primary-button" onClick={onClose}>
          Done
        </button>
      </footer>
    </Dialog>
  );
}
