// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { App } from './app/app.component';
import { QuizPageComponent } from './app/quiz-page.component';
import { AttemptsComponent } from './app/attempts.component';

const routes = [
  { path: 'quiz/:id', component: QuizPageComponent },
  // other app-level routes can go here
];

bootstrapApplication(App, {
  providers: [
    provideRouter(routes)
  ]
}).catch(err => console.error(err));
