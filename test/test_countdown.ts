import { sampleExams } from './fixtures';
import { getExamStatus, calculateCountdown, getNextUpcomingExam } from '../src/lib/dateUtils';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${msg}`);
}

console.log('--- Testing ExamDock Countdown Engine ---');

// Test 1: Current date before first exam (Jan 27, 2030 04:00 local time)
const nowBefore = new Date('2030-01-27T04:00:00').getTime();
const res1 = getNextUpcomingExam(sampleExams, nowBefore);
assert(res1.nextExam !== null, 'Found next exam');
assert(res1.nextExam?.courseCode === 'CHEM 101', 'Next exam is General Chemistry');
assert(res1.completedCount === 0, 'Completed count is 0');
assert(res1.totalCount === 2, 'Total count is 2');

const cd1 = calculateCountdown(res1.nextExam!, nowBefore);
assert(cd1.status === 'upcoming', 'Status is upcoming');
assert(cd1.days === 6, `Days remaining is 6 (got ${cd1.days})`);
assert(cd1.hours === 5, `Hours remaining is 5 (got ${cd1.hours})`);
assert(cd1.minutes === 30, `Minutes remaining is 30 (got ${cd1.minutes})`);
console.log(`Formatted: ${cd1.formatted}`);

// Test 2: Exam Today (Feb 2, 2030 07:30 local time)
const nowToday = new Date('2030-02-02T07:30:00').getTime();
const statusToday = getExamStatus(sampleExams[0], nowToday);
assert(statusToday === 'today', `Feb 2 morning is 'today' (got ${statusToday})`);

// Test 3: Exam In Progress (Feb 2, 2030 10:15 local time)
const nowInProgress = new Date('2030-02-02T10:15:00').getTime();
const statusInProgress = getExamStatus(sampleExams[0], nowInProgress);
assert(statusInProgress === 'in-progress', `Exam running is 'in-progress' (got ${statusInProgress})`);
const cdProgress = calculateCountdown(sampleExams[0], nowInProgress);
assert(cdProgress.status === 'in-progress', 'Countdown status is in-progress');
assert(cdProgress.hours === 1, `1 hour remaining to end (got ${cdProgress.hours})`);
assert(cdProgress.minutes === 15, `15 min remaining to end (got ${cdProgress.minutes})`);

// Test 4: Automatic advancement when exam ends (Feb 2, 2030 11:35 local time)
const nowAfterFirst = new Date('2030-02-02T11:35:00').getTime();
const res2 = getNextUpcomingExam(sampleExams, nowAfterFirst);
assert(res2.completedCount === 1, 'Completed count is now 1');
assert(res2.nextExam?.courseCode === 'HIST 101', 'Next exam advanced to World History (HIST 101)');

// Test 5: All exams completed (Feb 9, 2030 15:00 local time)
const nowAllDone = new Date('2030-02-09T15:00:00').getTime();
const resAll = getNextUpcomingExam(sampleExams, nowAllDone);
assert(resAll.nextExam === null, 'Next exam is null when all done');
assert(resAll.completedCount === 2, 'Completed count is 2 of 2');

console.log('🎉 ALL COUNTDOWN ENGINE TESTS PASSED PERFECTLY!');
