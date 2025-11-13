import { ChangeDetectionStrategy, Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CourseCardComponent } from './course-card.component';
import { QuizPageComponent } from './quiz-page.component';



// --- Interfaces for Type Safety ---
interface Course {
  id: number;
  title: string;
  instructor: string;
  progress: number; // 0 to 100
  enrolledStudents: number;
  lastAccessed: string;
  isCompleted: boolean;
}

interface User {
  
  id: number;
  name: string;
  role: 'Student' | 'Instructor';
}
type AppView = 'Dashboard' | 'Courses' | 'Assessments' | 'Certificates' | 'Attempts';


// --- Mock Data ---
const mockCourses: Course[] = [
  { id: 1, title: 'Advanced Angular State Management', instructor: 'Dr. Evelyn Reed', progress: 75, enrolledStudents: 154, lastAccessed: '2 hours ago', isCompleted: false },
  { id: 2, title: 'Serverless Architecture with Flask', instructor: 'Prof. John Davies', progress: 100, enrolledStudents: 89, lastAccessed: '3 days ago', isCompleted: true },
  { id: 3, title: 'PostgreSQL Performance Tuning', instructor: 'Dr. Evelyn Reed', progress: 30, enrolledStudents: 210, lastAccessed: '1 week ago', isCompleted: false },
  { id: 4, title: 'Interactive Quiz Design & Gamification', instructor: 'Prof. Jane Smith', progress: 0, enrolledStudents: 45, lastAccessed: 'N/A', isCompleted: false },
  { id: 5, title: 'UX for Enterprise Applications', instructor: 'Prof. John Davies', progress: 100, enrolledStudents: 120, lastAccessed: '2 months ago', isCompleted: true },
];

const mockUser: User = { id: 101, name: 'Akash Sk', role: 'Student' };

@Component({
  selector: 'app-root',
  standalone: true,
    imports: [
    CommonModule,
    CourseCardComponent,
    // Register quiz route (standalone route component)
    RouterModule,
  ],

  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <style>
      :host {
        --primary-color: #4f46e5;
        --accent-color: #10b981;
        --bg-dark: #0f172a;
        --bg-medium: #1e293b;
        --text-light: #f1f5f9;
        font-family: 'Inter', sans-serif;
        display: block;
        height: 100vh;
        overflow: hidden;
      }
    </style>

    <div class="h-screen flex antialiased bg-gray-900 text-text-light">

      <!-- Sidebar Navigation -->
      <aside class="w-64 bg-bg-medium p-6 shadow-2xl transition-all duration-300 hidden md:block relative">
        <div class="flex items-center space-x-3 mb-10">
          <div class="text-3xl font-bold text-primary-color">LMS</div>
          <div class="text-sm font-light text-gray-400">Advanced Suite</div>
        </div>

        <nav class="space-y-3">
          <!-- Navigation Items -->
          <button
            *ngFor="let item of navItems; trackBy: trackByView"
            (click)="currentView.set(item.view)"
            [class]="(currentView() === item.view ? 'bg-primary-color text-white shadow-lg shadow-primary-color/30' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white') + ' flex items-center w-full px-4 py-3 rounded-xl transition duration-200 text-sm font-medium'"
            [innerHTML]="item.icon + ' ' + item.label"
            class="text-left"
          >
          </button>
        </nav>

        <div class="absolute bottom-6 w-full pr-6">
            <div class="text-xs text-gray-500 mt-6 pt-6 border-t border-gray-700">
                Logged in as:
                <span class="font-semibold text-white">{{ currentUser() }}</span>
                <span class="block mt-1">Role: {{ currentUserRole() }}</span>
                <span class="block mt-1 text-xs text-gray-600">User ID: {{ userId }} (Mock)</span>
            </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="flex-1 overflow-y-auto p-4 md:p-10">
        <!-- Header & Role Switcher -->
        <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-700/50 mb-8">
          <h1 class="text-4xl font-extrabold text-white">{{ currentView() }}</h1>

          <!-- Role Switcher -->
          <div class="flex items-center space-x-4 mt-4 sm:mt-0 bg-bg-medium p-2 rounded-xl border border-gray-700">
            <span class="text-sm text-gray-400 font-medium">Switch Role:</span>
            <button 
              (click)="currentUserRole.set('Student')" 
              [ngClass]="currentUserRole() === 'Student' ? 'bg-accent-color text-white' : 'bg-gray-600 text-gray-300'"
              class="px-4 py-2 text-sm font-semibold rounded-lg transition hover:opacity-80"
            >
              Student
            </button>
            <button 
              (click)="currentUserRole.set('Instructor')" 
              [ngClass]="currentUserRole() === 'Instructor' ? 'bg-accent-color text-white' : 'bg-gray-600 text-gray-300'"
              class="px-4 py-2 text-sm font-semibold rounded-lg transition hover:opacity-80"
            >
              Instructor
            </button>
          </div>
        </header>

        <!-- Dynamic Content Area -->
        <div class="mt-8">
          <ng-container [ngSwitch]="currentView()">

            <div *ngSwitchCase="'Dashboard'">
  <div *ngIf="currentUserRole() === 'Student'; else instructorDash">
    <div class="space-y-10">
      <!-- Key Metrics (kept minimal here, you can expand) -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-primary-color">
          <p class="text-sm text-gray-400 uppercase tracking-wider">Active Courses</p>
          <p class="text-4xl font-extrabold text-white mt-1">{{ enrolledCourses().length }}</p>
        </div>
        <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-accent-color">
          <p class="text-sm text-gray-400 uppercase tracking-wider">Courses Completed</p>
          <p class="text-4xl font-extrabold text-white mt-1">{{ completedCourses().length }}</p>
        </div>
        <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-amber-500">
          <p class="text-sm text-gray-400 uppercase tracking-wider">Learning Hours</p>
          <p class="text-4xl font-extrabold text-white mt-1">47.5<span class="text-xl font-semibold ml-2">hrs</span></p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Upcoming Assessment (keeps your existing logic) -->
        <div class="lg:col-span-1 bg-bg-medium p-6 rounded-2xl shadow-lg border border-gray-700">
          <h3 class="text-xl font-semibold mb-4 text-white">Upcoming Assessment</h3>
<ng-container *ngIf="nextAssessment() as na; else noAssess">
  <div class="bg-gray-800 p-4 rounded-xl space-y-2">
    <p class="font-bold text-lg text-amber-300">{{ na?.title }}</p>
    <p class="text-sm text-gray-400">Due Date: <span class="font-semibold text-white">Oct 25, 2025</span></p>
    <p class="text-sm text-gray-400">Time Limit: 45 minutes</p>
  </div>

  <!-- use safe navigation for id as well (startQuiz accepts number|any so undefined is OK) -->
  <button
    class="mt-4 w-full bg-amber-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-amber-500 transition"
    (click)="startQuiz(na?.id)"
  >
    Start Quiz Now
  </button>
</ng-container>

<ng-template #noAssess>
  <p class="text-gray-500">No active assessments pending.</p>
</ng-template>


<ng-template #noAssess>
  <p class="text-gray-500">No active assessments pending.</p>
</ng-template>


        </div>

        <!-- Active Courses List: use CourseCardComponent -->
        <div class="lg:col-span-2 space-y-6">
          <h3 class="text-2xl font-bold text-white">My Active Courses</h3>

          <ng-container *ngIf="enrolledCourses().length > 0; else noActiveCourses">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <app-course-card
                *ngFor="let c of enrolledCourses()"
                [course]="c"
                (open)="handleOpenCourse($event)"
              ></app-course-card>
            </div>
          </ng-container>

          <ng-template #noActiveCourses>
            <div class="bg-bg-medium p-6 text-center rounded-2xl border border-dashed border-gray-700 text-gray-500">
              You are not currently enrolled in any active courses. Browse the 'All Courses' tab to begin!
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  </div>

  <ng-template #instructorDash>
    <div [innerHTML]="renderInstructorDashboard()"></div>
  </ng-template>
</div>


            <div *ngSwitchCase="'Courses'">
              <div [innerHTML]="renderCoursesView()"></div>
            </div>

            <div *ngSwitchCase="'Assessments'">
              <div [innerHTML]="renderAssessmentsView()"></div>
            </div>

            <div *ngSwitchCase="'Certificates'">
              <div [innerHTML]="renderCertificatesView()"></div>
            </div>

            <div *ngSwitchDefault class="text-center py-20 text-gray-500">Select a navigation item to begin.</div>
          </ng-container>
        </div>
        <router-outlet></router-outlet>

      </main>
    </div>
  `,
})
export class App {
  constructor(private router: Router) {}
  // Global App State (Signals)
  currentUserRole = signal<'Student' | 'Instructor'>('Student');
currentView = signal<AppView>('Dashboard');
  courses = signal<Course[]>(mockCourses);
  userId = 'A2D3-B8F1-C7E4'; // Mock User ID

  // Computed Properties
  enrolledCourses = computed(() => this.courses().filter(c => c.progress > 0 && c.progress < 100));
  completedCourses = computed(() => this.courses().filter(c => c.isCompleted));
  instructorCourses = computed(() => this.courses().filter(c => c.instructor.includes('Reed'))); // Mock instructor filter
  nextAssessment = computed(() => this.courses().find(c => c.progress > 0 && c.progress < 100));

  currentUser = computed(() => mockUser.name);

navItems: { label: string; view: AppView | 'Attempts' ; icon?: string; route?: string }[] = [
  { label: 'Dashboard', view: 'Dashboard', icon: '', route: '/' },
  { label: 'All Courses', view: 'Courses', icon: '', route: '/courses' },
  { label: 'Assessments', view: 'Assessments', icon: '', route: '/assessments' },
  { label: 'Certificates', view: 'Certificates', icon: '', route: '/certificates' },
  // new Attempts nav item (opens attempts route)
  { label: 'Attempts', view: 'Dashboard', icon: '<svg ...></svg>', route: '/attempts' },
];

  // --- Rendering Functions (Simulating Sub-Components) ---
  private renderCourseCard(course: Course, isInstructorView: boolean): string {
    const progressClass = course.progress === 100 ? 'bg-accent-color' : 'bg-primary-color';
    const progressLabel = course.isCompleted ? 'Completed' : `${course.progress}% Complete`;

    return `
      <div class="bg-bg-medium p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-primary-color transition duration-300 transform hover:-translate-y-0.5">
        <h3 class="text-xl font-bold mb-2 text-white">${course.title}</h3>
        <p class="text-sm text-gray-400 mb-4">Instructor: ${course.instructor}</p>

        ${isInstructorView ? `
          <div class="mb-4">
            <p class="text-2xl font-extrabold text-accent-color">${course.enrolledStudents}</p>
            <p class="text-xs text-gray-500 uppercase tracking-wider">Total Enrollments</p>
          </div>
          <button class="w-full bg-indigo-700/80 text-white py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition">Manage Course</button>
        ` : `
          <div class="h-2 bg-gray-700 rounded-full mb-2">
            <div class="h-full ${progressClass} rounded-full" style="width: ${course.progress}%;"></div>
          </div>
          <div class="flex justify-between items-center text-xs text-gray-400 mb-4">
            <span>Progress: <span class="font-semibold text-white">${progressLabel}</span></span>
            <span>Last accessed: ${course.lastAccessed}</span>
          </div>
          <button class="w-full bg-primary-color text-white py-2 rounded-xl text-sm font-medium hover:bg-primary-color/80 transition">
            ${course.isCompleted ? 'View Certificate' : 'Continue Learning'}
          </button>
        `}
      </div>
    `;
  }

  // --- STUDENT VIEWS ---
  renderStudentDashboard(): string {
    const activeCoursesHtml = this.enrolledCourses().map(c => this.renderCourseCard(c, false)).join('');
    const nextAssessment = this.courses().find(c => c.progress > 0 && c.progress < 100);

    return `
      <div class="space-y-10">
        <!-- Key Metrics -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-primary-color">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Active Courses</p>
            <p class="text-4xl font-extrabold text-white mt-1">${this.enrolledCourses().length}</p>
          </div>
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-accent-color">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Courses Completed</p>
            <p class="text-4xl font-extrabold text-white mt-1">${this.completedCourses().length}</p>
          </div>
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-amber-500">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Learning Hours</p>
            <p class="text-4xl font-extrabold text-white mt-1">47.5<span class="text-xl font-semibold ml-2">hrs</span></p>
          </div>
        </div>

        <!-- Upcoming Assessment & Current Courses -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Upcoming Assessment (Mock Feature) -->
          <div class="lg:col-span-1 bg-bg-medium p-6 rounded-2xl shadow-lg border border-gray-700">
            <h3 class="text-xl font-semibold mb-4 text-white">Upcoming Assessment</h3>
            ${nextAssessment ? `
              <div class="bg-gray-800 p-4 rounded-xl space-y-2">
                <p class="font-bold text-lg text-amber-300">${nextAssessment.title} Quiz</p>
                <p class="text-sm text-gray-400">Due Date: <span class="font-semibold text-white">Oct 25, 2025</span></p>
                <p class="text-sm text-gray-400">Time Limit: 45 minutes</p>
              </div>
              <button class="mt-4 w-full bg-amber-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-amber-500 transition" onclick="alert('Navigating to assessment for ${nextAssessment.title}.')">
                Start Quiz Now
              </button>
            ` : `
              <p class="text-gray-500">No active assessments pending.</p>
            `}
          </div>

          <!-- Active Courses List -->
          <div class="lg:col-span-2 space-y-6">
            <h3 class="text-2xl font-bold text-white">My Active Courses</h3>
            ${this.enrolledCourses().length > 0 ? `
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                ${activeCoursesHtml}
              </div>
            ` : `
              <div class="bg-bg-medium p-6 text-center rounded-2xl border border-dashed border-gray-700 text-gray-500">
                You are not currently enrolled in any active courses. Browse the 'All Courses' tab to begin!
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // --- INSTRUCTOR VIEWS ---
  renderInstructorDashboard(): string {
    const myCourses = this.instructorCourses();
    const totalStudents = myCourses.reduce((sum, course) => sum + course.enrolledStudents, 0);
    const myCoursesHtml = myCourses.map(c => this.renderCourseCard(c, true)).join('');

    return `
      <div class="space-y-10">
        <!-- Instructor Key Metrics -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-indigo-500">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Courses Taught</p>
            <p class="text-4xl font-extrabold text-white mt-1">${myCourses.length}</p>
          </div>
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-teal-500">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Total Students Impacted</p>
            <p class="text-4xl font-extrabold text-white mt-1">${totalStudents}</p>
          </div>
          <div class="bg-bg-medium p-6 rounded-2xl shadow-lg border-l-4 border-rose-500">
            <p class="text-sm text-gray-400 uppercase tracking-wider">Pending Reviews</p>
            <p class="text-4xl font-extrabold text-white mt-1">4</p>
            <p class="text-xs text-rose-300">New quizzes to grade</p>
          </div>
        </div>

        <div class="space-y-6">
          <div class="flex justify-between items-center">
            <h3 class="text-2xl font-bold text-white">My Managed Courses</h3>
            <button class="bg-accent-color text-white py-2 px-4 rounded-xl text-sm font-medium hover:bg-accent-color/80 transition flex items-center" onclick="alert('Navigating to new course creation form.')">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
              Create New Course
            </button>
          </div>

          ${myCourses.length > 0 ? `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              ${myCoursesHtml}
            </div>
          ` : `
            <div class="bg-bg-medium p-6 text-center rounded-2xl border border-dashed border-gray-700 text-gray-500">
              You are not assigned as the instructor for any courses yet.
            </div>
          `}

        </div>

        <div class="bg-bg-medium p-6 rounded-2xl border border-gray-700">
          <h3 class="text-xl font-semibold text-white mb-2">Video Hosting & Content Upload (Mock Backend)</h3>
          <p class="text-gray-400 text-sm">In the real system (Django/Flask backend), a secure video hosting API would manage content. This UI would provide a dedicated upload and transcoding interface.</p>
          <button class="mt-4 bg-gray-600 text-white py-2 px-4 rounded-xl text-sm font-medium hover:bg-gray-500 transition" onclick="alert('Opening video upload modal.')">
            Upload Video Lecture
          </button>
        </div>
      </div>
    `;
  }

  // --- GENERAL VIEWS ---
  renderCoursesView(): string {
    const allCoursesHtml = this.courses().map(c => this.renderCourseCard(c, this.currentUserRole() === 'Instructor')).join('');

    return `
      <div class="space-y-6">
        <p class="text-gray-400">Browse all available courses on the LMS platform. Filter by category, difficulty, or instructor.</p>
        <div class="flex flex-wrap gap-3 p-4 bg-gray-800 rounded-xl">
          <button class="text-sm px-3 py-1.5 rounded-full bg-primary-color text-white">All Topics</button>
          <button class="text-sm px-3 py-1.5 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600">Frontend (Angular/Vue)</button>
          <button class="text-sm px-3 py-1.5 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600">Backend (Django/Flask)</button>
          <button class="text-sm px-3 py-1.5 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600">Database (PostgreSQL)</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${allCoursesHtml}
        </div>
      </div>
    `;
  }

  renderAssessmentsView(): string {
    const quizzes = [
      { id: 1, title: 'Module 1: Angular Signals Deep Dive', status: 'Pending', score: 'N/A', attempts: 0 },
      { id: 2, title: 'Django ORM Security Practices', status: 'Completed', score: '92%', attempts: 1 },
      { id: 3, title: 'Final Exam: Full Stack LMS Architecture', status: 'Overdue', score: 'N/A', attempts: 0 },
      { id: 4, title: 'Module 3: Relational vs. NoSQL Databases', status: 'Completed', score: '78%', attempts: 2 },
    ];

    const quizzesHtml = quizzes.map(quiz => {
      const statusClass = quiz.status === 'Completed' ? 'bg-accent-color' : (quiz.status === 'Pending' ? 'bg-amber-500' : 'bg-rose-500');
      const actionButton = quiz.status === 'Completed' ?
        `<button class="bg-gray-600 text-white py-1.5 px-4 rounded-lg text-xs hover:bg-gray-500 transition">Review Attempt</button>` :
        `<button class="bg-primary-color text-white py-1.5 px-4 rounded-lg text-xs hover:bg-primary-color/80 transition" onclick="alert('Starting interactive quiz: ${quiz.title}')">Start Quiz</button>`;

      return `
        <div class="flex justify-between items-center bg-gray-800 p-4 rounded-xl shadow-md border-l-4 border-gray-700 hover:border-primary-color transition duration-200">
          <div>
            <p class="text-lg font-semibold text-white">${quiz.title}</p>
            <p class="text-sm text-gray-400">Attempts: ${quiz.attempts} | Score: ${quiz.score}</p>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-xs font-medium ${statusClass} text-white px-3 py-1 rounded-full">${quiz.status}</span>
            ${actionButton}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <h3 class="text-2xl font-bold text-white">Interactive Quizzes & Examinations</h3>
        <p class="text-gray-400">Your results and upcoming assessments are listed below. Quizzes are designed to be interactive with multiple-choice, coding challenges, and short-answer formats (in the actual backend implementation).</p>
        <div class="space-y-4">
          ${quizzesHtml}
        </div>
      </div>
    `;
  }

  renderCertificatesView(): string {
    const certificatesHtml = this.completedCourses().map(course => {
      return `
        <div class="flex justify-between items-center bg-gray-800 p-4 rounded-xl shadow-md border-l-4 border-accent-color">
          <div>
            <p class="text-lg font-semibold text-white">Certificate of Completion</p>
            <p class="text-sm text-gray-400">${course.title}</p>
            <p class="text-xs text-gray-500 mt-1">Issued on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <button class="bg-accent-color text-white py-2 px-4 rounded-xl text-sm font-medium hover:bg-accent-color/80 transition flex items-center" onclick="alert('Simulating PDF certificate generation for ${course.title}.')">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 0-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download Certificate
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <h3 class="text-2xl font-bold text-white">Your Credentials</h3>
        <p class="text-gray-400">Congratulations on completing your studies! Your digitally signed certificates are available for download below. These certificates are generated dynamically by the backend system (mocked here) upon completion of all course modules and final assessments.</p>

        ${this.completedCourses().length > 0 ? `
          <div class="space-y-4">
            ${certificatesHtml}
          </div>
        ` : `
          <div class="bg-bg-medium p-6 text-center rounded-2xl border border-dashed border-gray-700 text-gray-500">
            Complete a course (100% progress) to unlock your first certificate!
          </div>
        `}
      </div>
    `;
  }
// trackBy for navigation buttons
// relaxed trackBy that works with the navItems you currently supply
trackByView(index: number, item: { label: string; view: string; icon?: string } | any): string | number {
  // return the view (string) if present, otherwise fall back to index
  return item?.view ?? index;
}

// --- Event handlers used by the template ---
handleOpenCourse(courseId: number | any): void {
  // For now, show a temporary alert (you can replace this with routing logic later)
  alert('Open course with id: ' + courseId);
}

startQuiz(courseId: number | any): void {
  this.router.navigate(['/quiz', courseId]);
}
}