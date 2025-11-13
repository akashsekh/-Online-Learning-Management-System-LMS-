// src/app/quiz.service.ts
import { Injectable } from '@angular/core';

export interface QuizAttempt {
  courseId: number;
  startedAt: string; // ISO
  finishedAt?: string;
  answers: Record<string, string>; // questionId -> selectedAnswer
  score?: number;
}

@Injectable({ providedIn: 'root' })
export class QuizService {
  private storageKeyPrefix = 'quiz-attempt-';

  saveAttempt(attempt: QuizAttempt) {
    const key = this.storageKeyPrefix + attempt.courseId;
    localStorage.setItem(key, JSON.stringify(attempt));
  }

  loadAttempt(courseId: number): QuizAttempt | null {
    const data = localStorage.getItem(this.storageKeyPrefix + courseId);
    return data ? JSON.parse(data) as QuizAttempt : null;
  }

  clearAttempt(courseId: number) {
    localStorage.removeItem(this.storageKeyPrefix + courseId);
  }
}
