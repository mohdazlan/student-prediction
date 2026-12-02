"use client";

import { useState, useEffect, useCallback } from "react";
import type { Student } from "@/src/types/student";
import seedData from "@/src/data/students.json";

const STORAGE_KEY = "ipad_students";

function loadFromStorage(): Student[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Student[];
  } catch {
    return null;
  }
}

function saveToStorage(students: Student[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    window.localStorage.setItem("ipad_last_updated", new Date().toISOString());
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

export interface StudentStore {
  students: Student[];
  getStudentById: (id: string) => Student | undefined;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  addStudent: (student: Omit<Student, "id">) => void;
}

export function useStudentStore(): StudentStore {
  const [students, setStudents] = useState<Student[]>([]);

  // Seed from localStorage (or JSON) on mount — client-side only
  useEffect(() => {
    const stored = loadFromStorage();
    if (stored && stored.length > 0) {
      setStudents(stored);
    } else {
      // First load: seed from bundled JSON
      const seeded = seedData as Student[];
      setStudents(seeded);
      saveToStorage(seeded);
    }
  }, []);

  const getStudentById = useCallback(
    (id: string): Student | undefined => {
      return students.find((s) => s.id === id || s.no_pendaftaran === id);
    },
    [students]
  );

  const updateStudent = useCallback(
    (id: string, updates: Partial<Student>): void => {
      setStudents((prev) => {
        const next = prev.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        );
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const addStudent = useCallback(
    (student: Omit<Student, "id">): void => {
      const newStudent: Student = {
        ...student,
        id: `STU_${Date.now()}`,
      };
      setStudents((prev) => {
        const next = [...prev, newStudent];
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  return { students, getStudentById, updateStudent, addStudent };
}
