import { Exam } from "../src/types/exam";

export const sampleExams: Exam[] = [2, 8].map((day, index) => {
  const date = `2030-02-0${day}`;
  return {
    id: `sample-${index + 1}`,
    courseName: ["General Chemistry", "World History"][index],
    courseCode: ["CHEM 101", "HIST 101"][index],
    date,
    dayOfWeek: "",
    startTime: "09:30",
    endTime: "11:30",
    startIso: new Date(`${date}T09:30:00`).toISOString(),
    endIso: new Date(`${date}T11:30:00`).toISOString(),
    accent: "green",
    iconName: "BookOpen",
  };
});
