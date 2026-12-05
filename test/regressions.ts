import { sampleExams } from "./fixtures";
import { getExamStatus } from "../src/lib/dateUtils";
import { DEFAULT_SETTINGS, loadExams, saveExams } from "../src/lib/storage";
import { dueReminder } from "../src/lib/notifications";
import assert from "node:assert/strict";
import { fitWindow } from "../src/lib/windowBounds";

async function run() {
  const area = { x: 0, y: 0, width: 1280, height: 680 };
  assert.deepEqual(
    fitWindow({ width: 460, height: 780 }, { x: 1200, y: 620 }, area),
    { width: 460, height: 664, x: 812, y: 8 },
  );
  assert.deepEqual(
    fitWindow(
      { width: 380, height: 246 },
      { x: -1800, y: -100 },
      { x: -1920, y: 0, width: 1920, height: 1040 },
    ),
    { width: 380, height: 246, x: -1800, y: 8 },
  );
  const exam = sampleExams[0];
  assert.equal(
    getExamStatus(exam, Date.parse("2030-02-01T23:59:59")),
    "upcoming",
    "Evening before is not today",
  );
  assert.equal(
    getExamStatus(exam, Date.parse("2030-02-02T00:00:00")),
    "today",
    "Local midnight begins exam day",
  );
  assert.equal(getExamStatus(exam, Date.parse(exam.startIso)), "in-progress");
  assert.equal(getExamStatus(exam, Date.parse(exam.endIso)), "completed");
  assert.equal(
    dueReminder(
      exam,
      DEFAULT_SETTINGS,
      Date.parse("2030-01-26T20:00:00"),
    ),
    7,
    "Reminder survives missed morning window",
  );
  assert.equal(
    dueReminder(
      exam,
      DEFAULT_SETTINGS,
      Date.parse("2030-02-01T23:30:00"),
    ),
    1,
  );
  assert.equal(
    dueReminder(
      exam,
      DEFAULT_SETTINGS,
      Date.parse("2030-02-02T07:00:00"),
    ),
    0,
  );
  assert.equal(
    dueReminder(exam, DEFAULT_SETTINGS, Date.parse(exam.startIso)),
    null,
    "No pre-exam reminder after start",
  );
  assert.equal(
    dueReminder(
      exam,
      { ...DEFAULT_SETTINGS, notify7Days: false },
      Date.parse("2030-01-26T20:00:00"),
    ),
    null,
  );
  const memory = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => memory.set(key, value),
    },
  });
  await saveExams(sampleExams);
  assert.deepEqual(await loadExams(), sampleExams, "Saved exams survive restart");
  await saveExams([]);
  assert.deepEqual(await loadExams(), [], "Empty schedule survives restart");
  memory.clear();
  assert.deepEqual(
    await loadExams(),
    [],
    "First launch starts with an empty schedule",
  );
  console.log(
    "Regression checks passed: local date boundaries, reminder windows, and empty schedule persistence.",
  );
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
