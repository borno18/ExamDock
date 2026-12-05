import React from 'react';
import { Exam, AppSettings } from '../types/exam';
import { ExamCard } from './ExamCard';

interface ExamTimelineProps {
  exams: Exam[];
  nextExamId: string | null;
  settings: AppSettings;
  nowMs: number;
  onEditExam?: (exam: Exam) => void;
  onDeleteExam?: (id: string) => void;
}

export const ExamTimeline: React.FC<ExamTimelineProps> = ({
  exams,
  nextExamId,
  settings,
  nowMs,
  onEditExam,
  onDeleteExam
}) => {
  return (
    <div className="flex flex-col gap-3 py-1">
      {exams.map((exam) => (
        <ExamCard
          key={exam.id}
          exam={exam}
          isNext={exam.id === nextExamId}
          settings={settings}
          nowMs={nowMs}
          onEdit={onEditExam}
          onDelete={onDeleteExam}
        />
      ))}
    </div>
  );
};
