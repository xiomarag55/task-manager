import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus, TaskPriority } from '../../core/models/task.model';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Backdrop -->
    <div class="fixed inset-0 z-50 flex items-center justify-center px-4"
         (click)="onClose()">

      <!-- Overlay -->
      <div class="absolute inset-0 bg-void-950/80 backdrop-blur-sm"></div>

      <!-- Modal card -->
      <div class="relative w-full max-w-lg bg-void-800 border border-white/[0.1]
                  rounded-2xl shadow-modal animate-slide-up"
           (click)="$event.stopPropagation()">

        <!-- Header -->
        <div class="flex items-center justify-between px-6 pt-6 pb-4
                    border-b border-white/[0.06]">
          <div>
            <p class="font-mono text-[10px] text-neon-cyan/70 tracking-widest uppercase mb-0.5">
              {{ task ? '// EDIT RECORD' : '// NEW RECORD' }}
            </p>
            <h2 class="text-lg font-bold text-white">
              {{ task ? 'UPDATE TASK' : 'CREATE TASK' }}
            </h2>
          </div>
          <button (click)="onClose()"
                  class="w-8 h-8 flex items-center justify-center rounded-lg
                         text-void-500 hover:text-white hover:bg-white/[0.07]
                         transition-all cursor-pointer">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Form -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="px-6 py-5 space-y-4">

          <!-- Title -->
          <div>
            <label class="retro-label">&gt;_ TITLE *</label>
            <input formControlName="title" type="text" class="input-retro"
                   placeholder="Task title...">
            @if (form.get('title')?.invalid && form.get('title')?.touched) {
              <p class="mt-1 font-mono text-[11px] text-neon-red">!! TITLE REQUIRED</p>
            }
          </div>

          <!-- Description -->
          <div>
            <label class="retro-label">&gt;_ DESCRIPTION</label>
            <textarea formControlName="description" rows="3" class="input-retro resize-none"
                      placeholder="Optional notes..."></textarea>
          </div>

          <!-- Status + Priority -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="retro-label">&gt;_ STATUS *</label>
              <select formControlName="status" class="input-retro cursor-pointer">
                <option value="PENDING">PENDING</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
            <div>
              <label class="retro-label">&gt;_ PRIORITY *</label>
              <select formControlName="priority" class="input-retro cursor-pointer">
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>
          </div>

          <!-- Due date -->
          <div>
            <label class="retro-label">&gt;_ DUE DATE</label>
            <input formControlName="dueDate" type="datetime-local" class="input-retro
                   [color-scheme:dark]">
          </div>

          <!-- Error -->
          @if (error()) {
            <div class="flex items-center gap-2 px-4 py-3 bg-neon-red/10 border border-neon-red/20 rounded-xl">
              <p class="font-mono text-xs text-neon-red">!! {{ error() }}</p>
            </div>
          }

          <!-- Actions -->
          <div class="flex gap-3 pt-2">
            <button type="button" (click)="onClose()" class="btn-ghost flex-1 border border-white/[0.07]">
              CANCEL
            </button>
            <button type="submit" [disabled]="loading()"
                    class="flex-1 py-3 px-6 rounded-xl font-semibold text-sm tracking-widest uppercase
                           text-white bg-gradient-btn hover:brightness-110 hover:shadow-neon-cyan
                           active:scale-[0.98] transition-all duration-200 cursor-pointer
                           disabled:opacity-50 disabled:cursor-not-allowed">
              @if (loading()) { SAVING... } @else { {{ task ? 'UPDATE →' : 'CREATE →' }} }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class TaskModalComponent implements OnInit {
  @Input() task: Task | null = null;
  @Output() saved  = new EventEmitter<CreateTaskRequest | UpdateTaskRequest>();
  @Output() closed = new EventEmitter<void>();

  loading = () => false;
  error   = () => '';

  private _loading = false;
  private _error   = '';

  form = this.fb.group({
    title:       ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    status:      ['PENDING' as TaskStatus, Validators.required],
    priority:    ['MEDIUM'  as TaskPriority, Validators.required],
    dueDate:     [''],
  });

  constructor(private fb: FormBuilder) {
    this.loading = () => this._loading;
    this.error   = () => this._error;
  }

  ngOnInit(): void {
    if (this.task) {
      this.form.patchValue({
        title:       this.task.title,
        description: this.task.description ?? '',
        status:      this.task.status,
        priority:    this.task.priority,
        dueDate:     this.task.dueDate ? this.task.dueDate.slice(0, 16) : '',
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { title, description, status, priority, dueDate } = this.form.value as {
      title: string; description: string; status: TaskStatus;
      priority: TaskPriority; dueDate: string;
    };
    const payload: CreateTaskRequest = {
      title,
      description: description || undefined,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    };
    this.saved.emit(payload);
  }

  onClose(): void {
    this.closed.emit();
  }
}
