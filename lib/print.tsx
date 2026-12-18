"use client";

// Yazdırma: istenen kâğıdı gizli bir alana çizer, sonra tarayıcının yazdırma
// penceresini açar. Öğrenci orada "PDF olarak kaydet"i seçer.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { CourseId } from "./types";

export interface PrintJob {
  course: CourseId;
  title: string;
  durationText: string;
  questionIds: string[];
  lines: Record<string, number>;
  showNameFields: boolean;
  showAnswerGrid: boolean;
  variant: "soru" | "cevap";
}

const PrintContext = createContext<{ job: PrintJob | null; print: (j: PrintJob) => void } | null>(null);

export function PrintProvider({ children }: { children: ReactNode }) {
  const [job, setJob] = useState<PrintJob | null>(null);
  const [pending, setPending] = useState(false);

  const print = useCallback((j: PrintJob) => {
    setJob(j);
    setPending(true);
  }, []);

  useEffect(() => {
    if (!pending) return;
    // Kâğıt DOM'a çizildikten sonra yazdır.
    const t = setTimeout(() => {
      setPending(false);
      const prevTitle = document.title;
      document.title = job ? `${job.title}${job.variant === "cevap" ? " - Cevap Anahtarı" : ""}` : prevTitle; // PDF dosya adı
      window.print();
      document.title = prevTitle;
    }, 60);
    return () => clearTimeout(t);
  }, [pending, job]);

  return <PrintContext.Provider value={{ job, print }}>{children}</PrintContext.Provider>;
}

export function usePrint() {
  const v = useContext(PrintContext);
  if (!v) throw new Error("usePrint, PrintProvider içinde kullanılmalı");
  return v;
}
