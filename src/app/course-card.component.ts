// src/app/course-card.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';

export interface CourseMini {
  id: number;
  title: string;
  instructor: string;
  progress: number;
  enrolledStudents: number;
  lastAccessed: string;
  isCompleted: boolean;
}

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-bg-medium p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-primary-color transition duration-300 transform hover:-translate-y-0.5">
      <h3 class="text-xl font-bold mb-2 text-white">{{ course.title }}</h3>
      <p class="text-sm text-gray-400 mb-4">Instructor: {{ course.instructor }}</p>

      <ng-container *ngIf="!isInstructorView; else instructorBlock">
        <div class="h-2 bg-gray-700 rounded-full mb-2">
          <div class="h-full bg-primary-color rounded-full" [style.width.%]="course.progress"></div>
        </div>
        <div class="flex justify-between items-center text-xs text-gray-400 mb-4">
          <span>Progress: <span class="font-semibold text-white">{{ course.isCompleted ? 'Completed' : (course.progress + '% Complete') }}</span></span>
          <span>Last accessed: {{ course.lastAccessed }}</span>
        </div>
        <button (click)="onPrimary()" class="w-full bg-primary-color text-white py-2 rounded-xl text-sm font-medium hover:bg-primary-color/80 transition">
          {{ course.isCompleted ? 'View Certificate' : 'Continue Learning' }}
        </button>
      </ng-container>

      <ng-template #instructorBlock>
        <div class="mb-4">
          <p class="text-2xl font-extrabold text-accent-color">{{ course.enrolledStudents }}</p>
          <p class="text-xs text-gray-500 uppercase tracking-wider">Total Enrollments</p>
        </div>
        <button (click)="manage()" class="w-full bg-indigo-700/80 text-white py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition">Manage Course</button>
      </ng-template>
    </div>
  `,
})
export class CourseCardComponent {
  @Input() course!: CourseMini;
  @Input() isInstructorView = false;
  @Output() open = new EventEmitter<number>();
  @Output() manageCourse = new EventEmitter<number>();

  onPrimary() {
    this.open.emit(this.course.id);
  }
  manage() {
    this.manageCourse.emit(this.course.id);
  }
}
