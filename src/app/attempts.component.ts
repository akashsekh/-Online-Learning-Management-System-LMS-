// src/app/attempts.component.ts
import { Component } from '@angular/core';
import { CommonModule, NgForOf } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

interface SavedAttempt {
  courseId: string | number;
  timestamp: string;
  score: number;
  total: number;
  percent: number;
  answers: Record<string, any>;
}

@Component({
  selector: 'app-attempts',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-5xl mx-auto p-6">
      <button class="px-3 py-1 rounded bg-gray-700 text-white mb-4" (click)="goBack()">&larr; Back</button>
      <h2 class="text-2xl font-bold mb-4">Saved Attempts</h2>

      <div *ngIf="attempts.length === 0" class="text-gray-400">
        No saved attempts found. When you finish a quiz, it will appear here.
      </div>

      <div class="space-y-4">
        <div *ngFor="let a of attempts; let i = index" class="bg-gray-800 p-4 rounded">
          <div class="flex justify-between items-start">
            <div>
              <div class="text-sm text-gray-400">Course ID: <strong>{{ a.courseId }}</strong></div>
              <div class="text-xs text-gray-500 mt-1">Taken: {{ a.timestamp | date:'medium' }}</div>
              <div class="mt-2">Score: <strong>{{ a.score }} / {{ a.total }}</strong> — {{ a.percent }}%</div>
            </div>

            <div class="flex flex-col items-end gap-2">
              <button class="bg-amber-600 px-3 py-1 rounded text-white" (click)="retakeFromAttempt(a)">Retake</button>
              <button class="bg-rose-600 px-3 py-1 rounded text-white" (click)="remove(i)">Delete</button>
            </div>
          </div>

          <div class="mt-3 text-sm text-gray-300">
            <pre class="whitespace-pre-wrap">{{ a.answers | json }}</pre>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: block; color: #e6eef6; }
      pre { font-size: 0.9rem; color: #cbd5e1; }
    `,
  ],
})
export class AttemptsComponent {
  attempts: SavedAttempt[] = [];

  constructor(private router: Router) {
    this.load();
  }

  private load() {
    try {
      const raw = localStorage.getItem('lms_attempts');
      this.attempts = raw ? JSON.parse(raw) : [];
      // sort newest first
      this.attempts.sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1));
    } catch (err) {
      console.warn('Failed to read attempts', err);
      this.attempts = [];
    }
  }

  remove(index: number) {
    this.attempts.splice(index, 1);
    localStorage.setItem('lms_attempts', JSON.stringify(this.attempts));
    // reload to re-sort/shown updated list
    this.load();
  }

  goBack() {
    this.router.navigate(['/']);
  }

  retakeFromAttempt(a: SavedAttempt) {
    // navigate to quiz page with same courseId
    this.router.navigate(['/quiz', a.courseId]);
  }
}
