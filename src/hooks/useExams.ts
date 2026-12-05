import { useState, useEffect, useCallback } from 'react';
import { Exam } from '../types/exam';
import { loadExams, saveExams } from '../lib/storage';

export function useExams() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    loadExams().then((loaded) => {
      if (mounted) {
        setExams(loaded);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateExams = useCallback(async (newExams: Exam[]) => {
    setExams(newExams);
    await saveExams(newExams);
  }, []);

  const addExam = useCallback(async (exam: Exam) => {
    const updated = [...exams, exam].sort((a, b) =>
      new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    await updateExams(updated);
  }, [exams, updateExams]);

  const editExam = useCallback(async (updatedExam: Exam) => {
    const updated = exams.map((ex) => (ex.id === updatedExam.id ? updatedExam : ex)).sort((a, b) =>
      new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    await updateExams(updated);
  }, [exams, updateExams]);

  const deleteExam = useCallback(async (id: string) => {
    const updated = exams.filter((ex) => ex.id !== id);
    await updateExams(updated);
  }, [exams, updateExams]);

  const clearExams = useCallback(() => updateExams([]), [updateExams]);

  return {
    exams,
    loading,
    addExam,
    editExam,
    deleteExam,
    clearExams,
    updateExams
  };
}
