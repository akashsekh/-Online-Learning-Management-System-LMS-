// src/app/quiz-page.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

interface QuizQuestion {
  id: string;
  text: string;
  choices: string[];
  correct?: string; // optional: used for scoring in this mock
}

@Component({
  selector: 'app-quiz-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 max-w-4xl mx-auto">
      <button (click)="goBack()" class="mb-6 px-3 py-1 rounded bg-gray-700 text-white">← Back</button>

      <h2 class="text-2xl font-bold mb-2">Quiz — Course ID: {{ courseId }}</h2>
      <p class="text-sm text-gray-400 mb-6">This is a mock interactive quiz page. Replace with real questions later.</p>

      <div *ngIf="!finished">
        <div *ngFor="let q of questions" class="mb-6 bg-gray-800 p-4 rounded">
          <p class="font-semibold mb-3">{{ q.id }}. {{ q.text }}</p>
          <div class="flex gap-3">
            <button
              *ngFor="let c of q.choices"
              (click)="selectAnswer(q.id, c)"
              [class.selected]="answers[q.id] === c"
              class="px-3 py-1 rounded bg-gray-700 text-white"
            >
              {{ c }}
            </button>
          </div>
        </div>

        <div class="flex items-center gap-4 mt-4">
          <button (click)="finishQuiz()" class="px-4 py-2 rounded bg-amber-600 text-white">Finish Quiz</button>
          <button (click)="resetAnswers()" class="px-4 py-2 rounded bg-gray-600 text-white">Cancel</button>
        </div>
      </div>

      <!-- Results -->
      <div *ngIf="finished" class="mt-8">
        <h3 class="text-lg font-semibold">Results</h3>
        <p *ngIf="lastAttempt">Saved attempt for course {{ courseId }}.</p>
        <p *ngIf="!lastAttempt">No previous saved attempt — saving now.</p>
        <p>Score: {{ score }} / {{ questions.length }}</p>

        <pre class="mt-4 bg-gray-900 p-4 rounded text-sm">{{ lastAttempt?.answers | json }}</pre>

        <div class="mt-6 flex gap-3">
          <button (click)="resetAnswers()" class="px-4 py-2 rounded bg-amber-600 text-white">Retake</button>
          <button (click)="backToDashboard()" class="px-4 py-2 rounded bg-gray-600 text-white">Back to Dashboard</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .selected { outline: 2px solid #f59e0b; }
  `]
})
export class QuizPageComponent {
  courseId: string | null = null;
  questions: QuizQuestion[] = [
    { id: 'q1', text: 'What does Angular Signals provide?', choices: ['Answer A', 'Answer B'], correct: 'Answer A' },
    { id: 'q2', text: 'Is this quiz persisted? (Mock)', choices: ['Yes', 'No'], correct: 'Yes' }
  ];

  // user answers keyed by question id
  answers: Record<string, string> = {};
  finished = false;
  score = 0;

  // last saved attempt read from localStorage
  lastAttempt: { attempts: number; score: number; answers: Record<string,string>; ts: number } | null = null;

  constructor(private route: ActivatedRoute, private router: Router) {
    // read course id from route
    this.courseId = this.route.snapshot.paramMap.get('id');
    this.loadLastAttempt();
  }

  selectAnswer(qid: string, choice: string) {
    this.answers[qid] = choice;
  }

  computeScore(): number {
    let s = 0;
    for (const q of this.questions) {
      if (this.answers[q.id] && q.correct && this.answers[q.id] === q.correct) s++;
    }
    return s;
  }

  finishQuiz() {
    // compute
    this.score = this.computeScore();
    this.finished = true;

    // persist to localStorage
    const key = `quiz_attempts_course_${this.courseId}`;
    const existing = JSON.parse(localStorage.getItem(key) || 'null');
    const payload = {
      attempts: (existing?.attempts || 0) + 1,
      score: this.score,
      answers: this.answers,
      ts: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(payload));
    this.loadLastAttempt(); // refresh lastAttempt display
  }

  loadLastAttempt() {
    const key = `quiz_attempts_course_${this.courseId}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        this.lastAttempt = JSON.parse(raw);
      } catch (e) {
        console.warn('Could not parse saved attempt', e);
        this.lastAttempt = null;
      }
    } else {
      this.lastAttempt = null;
    }
  }
resetAnswers() {
  this.answers = {};
  this.finished = false;
  this.score = 0;
}


  backToDashboard() {
    // replace with your dashboard route if different
    this.router.navigate(['/']);
  }

  goBack() {
    // navigate back (or router.navigate(['/']))
    this.router.navigate(['/']);
  }
}
