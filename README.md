# ExamDock

**A desktop countdown and exam planner for Windows 11.**

Keep your next exam in view with a compact desktop widget. Expand it to manage your schedule, see what’s left, and set reminders.

[Download for Windows](https://github.com/borno18/ExamDock/releases/latest) · [Report an issue](https://github.com/borno18/ExamDock/issues)

## Screenshots

ExamDock’s countdown, schedule, and editor, shown with a sample exam schedule.

<p><strong>Compact countdown widget</strong></p>
<p><img src="docs/examdock-widget.png" alt="Compact widget counting down to General Chemistry" width="320"></p>

<table>
  <tr>
    <th scope="col">Exam dashboard</th>
    <th scope="col">Exam editor in Daylight theme</th>
  </tr>
  <tr>
    <td><img src="docs/examdock-dashboard.png" alt="Dashboard showing the next exam, completion progress, and three scheduled exams" width="360"></td>
    <td><img src="docs/examdock-exam-editor.png" alt="Applied Statistics exam editor with date, time, and course color controls" width="360"></td>
  </tr>
</table>

## Download and get started

ExamDock is available for **Windows 11 (x64)**. The [latest release](https://github.com/borno18/ExamDock/releases/latest) includes an EXE setup wizard, an MSI installer, and SHA-256 checksums. The installers are unsigned, so Windows may show an unknown publisher prompt.

1. Download and run the setup EXE, or use the MSI if you prefer Windows Installer.
2. Open ExamDock and select **Add your first exam**. New schedules start empty.
3. Enter your course details and the exam’s date, start time, and end time. ExamDock uses your device’s local time.
4. Collapse the schedule to keep just the countdown on your desktop. Closing the window hides it to the system tray, where you can reopen or quit ExamDock.

## Features

- **Live countdown** to the next exam, then to its end once it begins.
- **Editable schedule** with course colors, a remaining-exams filter, and completion progress.
- **Windows reminders** seven, three, and one day before an exam, plus an exam-day reminder in the final 3½ hours before it starts. ExamDock must be running to deliver reminders.
- **Desktop settings** for always-on-top, launch at sign-in, opacity, and light, dark, midnight, or system themes.

## Privacy

ExamDock stores your schedule and preferences on your device. It runs without an account or cloud sync and does not send schedule data to a server. The setup wizard may download Microsoft Edge WebView2 if it’s missing.

## Build from source

ExamDock uses Tauri 2, Rust, React, TypeScript, and Vite. On Windows, install Node.js 22.12+ from a supported release line and follow the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/) for Rust, the MSVC build tools, and WebView2.

```powershell
git clone https://github.com/borno18/ExamDock.git
cd ExamDock
npm ci
npm test
npm run tauri dev
```

Run `npm run dev` for a browser preview. Run `npm run tauri build` to create Windows installers under `src-tauri/target/release/bundle/`.
