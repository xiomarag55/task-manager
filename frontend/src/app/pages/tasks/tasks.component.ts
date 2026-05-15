import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { Task, TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../../core/models/task.model';
import { TaskModalComponent } from './task-modal.component';

type FilterTab = 'ALL' | TaskStatus;

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, TaskModalComponent],
  template: `
    <div class="min-h-screen bg-void-900">

      <!-- ===== NAVBAR ===== -->
      <nav class="sticky top-0 z-40 bg-void-800/80 backdrop-blur-xl
                  border-b border-white/[0.06]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16">

            <!-- Brand -->
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-neon-green animate-pulse-neon"></span>
                <span class="font-mono text-[10px] text-neon-green/70 tracking-widest">LIVE</span>
              </div>
              <h1 class="text-xl font-bold tracking-tight">
                TASK<span class="text-neon-cyan">MGR</span>
              </h1>
            </div>

            <!-- User info + logout -->
            <div class="flex items-center gap-4">
              <div class="hidden sm:flex flex-col items-end">
                <span class="font-mono text-[10px] text-void-500 tracking-widest">LOGGED IN AS</span>
                <span class="font-mono text-xs text-white font-medium truncate max-w-[180px]">
                  {{ currentUser()?.username ?? currentUser()?.email }}
                </span>
              </div>
              <button (click)="onLogout()"
                      class="flex items-center gap-2 px-3 py-1.5 rounded-lg
                             font-mono text-xs text-void-500 hover:text-neon-red
                             border border-white/[0.06] hover:border-neon-red/30
                             transition-all duration-150 cursor-pointer">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
                LOGOUT
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- ===== MAIN CONTENT ===== -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <!-- Page header -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p class="font-mono text-[10px] text-void-500 tracking-widest uppercase mb-1">
              // TASK MANAGER
            </p>
            <h2 class="text-3xl font-bold text-white">
              YOUR <span class="text-neon-cyan">TASKS</span>
            </h2>
          </div>

          <!-- Stats -->
          <div class="flex items-center gap-4">
            <div class="flex gap-3 font-mono text-xs">
              <span class="text-void-500">
                TOTAL <span class="text-white font-medium">{{ tasks().length }}</span>
              </span>
              <span class="text-void-600">|</span>
              <span class="text-neon-yellow">
                PENDING <span class="font-medium">{{ countByStatus('PENDING') }}</span>
              </span>
              <span class="text-void-600">|</span>
              <span class="text-neon-green">
                DONE <span class="font-medium">{{ countByStatus('COMPLETED') }}</span>
              </span>
            </div>

            <button (click)="openCreate()"
                    class="flex items-center gap-2 px-4 py-2 rounded-xl
                           bg-gradient-btn text-white font-semibold text-sm
                           tracking-widest uppercase hover:brightness-110 hover:shadow-neon-cyan
                           transition-all duration-200 cursor-pointer">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/>
              </svg>
              NEW TASK
            </button>
          </div>
        </div>

        <!-- ===== FILTER TABS ===== -->
        <div class="flex gap-2 mb-6 overflow-x-auto pb-1">
          @for (f of filterTabs; track f.id) {
            <button (click)="activeFilter.set(f.id)"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono
                           font-medium tracking-wider whitespace-nowrap transition-all duration-150 cursor-pointer"
                    [class.tab-active]="activeFilter() === f.id"
                    [class.tab-inactive]="activeFilter() !== f.id">
              <span class="w-1.5 h-1.5 rounded-full" [class]="f.dot"></span>
              {{ f.label }}
              <span class="font-mono text-[10px] opacity-60">({{ f.count() }})</span>
            </button>
          }
        </div>

        <!-- ===== LOADING ===== -->
        @if (loading()) {
          <div class="flex flex-col items-center justify-center py-24 gap-4">
            <svg class="w-10 h-10 animate-spin-slow text-neon-cyan" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"/>
              <path class="opacity-80" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p class="font-mono text-xs text-void-500 tracking-widest animate-pulse-neon">
              LOADING TASKS...
            </p>
          </div>
        }

        <!-- ===== EMPTY STATE ===== -->
        @if (!loading() && filteredTasks().length === 0) {
          <div class="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in">
            <div class="w-20 h-20 rounded-2xl bg-void-800 border border-white/[0.06]
                        flex items-center justify-center text-3xl">
              📋
            </div>
            <p class="font-mono text-sm text-void-500 tracking-widest">
              @if (activeFilter() === 'ALL') {
                NO TASKS YET — CREATE ONE ABOVE
              } @else {
                NO {{ activeFilter() }} TASKS
              }
            </p>
          </div>
        }

        <!-- ===== TASK GRID ===== -->
        @if (!loading() && filteredTasks().length > 0) {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            @for (task of filteredTasks(); track task.id) {
              <div class="card-retro p-5 relative group flex flex-col gap-3 cursor-default"
                   [class]="'priority-' + task.priority.toLowerCase()">

                <!-- Card header -->
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-semibold text-white text-sm leading-snug line-clamp-2 flex-1">
                    {{ task.title }}
                  </h3>
                  <!-- Action buttons (appear on hover) -->
                  <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
                    <button (click)="openEdit(task)"
                            class="w-7 h-7 flex items-center justify-center rounded-lg
                                   text-void-500 hover:text-neon-cyan hover:bg-neon-cyan/10
                                   transition-all cursor-pointer" title="Edit">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                              d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213l-4.5 1.5 1.5-4.5 12.362-12.226z"/>
                      </svg>
                    </button>
                    <button (click)="confirmDelete(task)"
                            class="w-7 h-7 flex items-center justify-center rounded-lg
                                   text-void-500 hover:text-neon-red hover:bg-neon-red/10
                                   transition-all cursor-pointer" title="Delete">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <!-- Description -->
                @if (task.description) {
                  <p class="text-void-500 text-xs leading-relaxed line-clamp-3">
                    {{ task.description }}
                  </p>
                }

                <!-- Spacer -->
                <div class="flex-1"></div>

                <!-- Badges row -->
                <div class="flex flex-wrap items-center gap-2">
                  <span [class]="statusClass(task.status)">
                    <span class="w-1.5 h-1.5 rounded-full" [class]="statusDot(task.status)"></span>
                    {{ statusLabel(task.status) }}
                  </span>
                  <span [class]="priorityClass(task.priority)">
                    {{ task.priority }}
                  </span>
                </div>

                <!-- Due date + created -->
                <div class="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                  @if (task.dueDate) {
                    <div class="flex items-center gap-1 font-mono text-[10px]"
                         [class]="isOverdue(task) ? 'text-neon-red' : 'text-void-500'">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg>
                      {{ formatDate(task.dueDate) }}
                    </div>
                  } @else {
                    <span></span>
                  }
                  <span class="font-mono text-[10px] text-void-600">
                    {{ timeAgo(task.updatedAt) }}
                  </span>
                </div>
              </div>
            }
          </div>
        }
      </main>

      <!-- ===== DELETE CONFIRM MODAL ===== -->
      @if (deleteTarget()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center px-4"
             (click)="deleteTarget.set(null)">
          <div class="absolute inset-0 bg-void-950/80 backdrop-blur-sm"></div>
          <div class="relative w-full max-w-sm bg-void-800 border border-neon-red/20
                      rounded-2xl shadow-modal p-6 animate-slide-up"
               (click)="$event.stopPropagation()">
            <div class="w-12 h-12 rounded-xl bg-neon-red/10 border border-neon-red/20
                        flex items-center justify-center mb-4">
              <svg class="w-6 h-6 text-neon-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
              </svg>
            </div>
            <p class="font-mono text-[10px] text-neon-red/70 tracking-widest mb-1">// CONFIRM DELETE</p>
            <h3 class="text-white font-bold text-lg mb-2">DELETE TASK?</h3>
            <p class="text-void-500 text-sm mb-6 font-mono">
              "{{ deleteTarget()?.title }}"<br>
              <span class="text-[11px]">THIS ACTION CANNOT BE UNDONE.</span>
            </p>
            <div class="flex gap-3">
              <button (click)="deleteTarget.set(null)" class="btn-ghost flex-1 border border-white/[0.07]">
                CANCEL
              </button>
              <button (click)="onDelete()" [disabled]="deleting()"
                      class="flex-1 py-2.5 px-4 rounded-xl font-mono font-semibold text-sm
                             tracking-widest uppercase text-white bg-neon-red/80 hover:bg-neon-red
                             transition-all cursor-pointer disabled:opacity-50">
                @if (deleting()) { DELETING... } @else { DELETE }
              </button>
            </div>
          </div>
        </div>
      }

      <!-- ===== TASK MODAL ===== -->
      @if (showModal()) {
        <app-task-modal
          [task]="editingTask()"
          (saved)="onModalSave($event)"
          (closed)="showModal.set(false)">
        </app-task-modal>
      }
    </div>
  `,
})
export class TasksComponent implements OnInit {
  tasks         = signal<Task[]>([]);
  loading       = signal(true);
  showModal     = signal(false);
  editingTask   = signal<Task | null>(null);
  deleteTarget  = signal<Task | null>(null);
  deleting      = signal(false);
  activeFilter  = signal<FilterTab>('ALL');
  modalLoading  = signal(false);

  filteredTasks = computed(() => {
    const f = this.activeFilter();
    return f === 'ALL' ? this.tasks() : this.tasks().filter(t => t.status === f);
  });

  filterTabs: Array<{ id: FilterTab; label: string; dot: string; count: () => number }> = [
    { id: 'ALL',         label: 'ALL',         dot: 'bg-white/40',       count: () => this.tasks().length },
    { id: 'PENDING',     label: 'PENDING',     dot: 'bg-neon-yellow',    count: () => this.countByStatus('PENDING') },
    { id: 'IN_PROGRESS', label: 'IN PROGRESS', dot: 'bg-neon-cyan',      count: () => this.countByStatus('IN_PROGRESS') },
    { id: 'COMPLETED',   label: 'COMPLETED',   dot: 'bg-neon-green',     count: () => this.countByStatus('COMPLETED') },
  ];

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void { this.loadTasks(); }

  get currentUser() { return this.authService.currentUser; }

  loadTasks(): void {
    this.loading.set(true);
    this.taskService.getAll().subscribe({
      next:  t  => { this.tasks.set(t); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingTask.set(null); this.showModal.set(true); }
  openEdit(t: Task): void { this.editingTask.set(t); this.showModal.set(true); }

  onModalSave(payload: CreateTaskRequest | UpdateTaskRequest): void {
    const editing = this.editingTask();
    if (editing) {
      this.taskService.update(editing.id, payload as UpdateTaskRequest).subscribe({
        next: updated => {
          this.tasks.update(list => list.map(t => t.id === updated.id ? updated : t));
          this.showModal.set(false);
        },
      });
    } else {
      this.taskService.create(payload as CreateTaskRequest).subscribe({
        next: created => {
          this.tasks.update(list => [created, ...list]);
          this.showModal.set(false);
        },
      });
    }
  }

  confirmDelete(t: Task): void { this.deleteTarget.set(t); }

  onDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.deleting.set(true);
    this.taskService.delete(t.id).subscribe({
      next: () => {
        this.tasks.update(list => list.filter(x => x.id !== t.id));
        this.deleteTarget.set(null);
        this.deleting.set(false);
      },
      error: () => this.deleting.set(false),
    });
  }

  onLogout(): void { this.authService.logout(); }

  countByStatus(s: TaskStatus): number {
    return this.tasks().filter(t => t.status === s).length;
  }

  statusLabel(s: TaskStatus): string {
    return s === 'IN_PROGRESS' ? 'IN PROGRESS' : s;
  }

  statusClass(s: TaskStatus): string {
    return { PENDING: 'tag-pending', IN_PROGRESS: 'tag-progress', COMPLETED: 'tag-completed' }[s];
  }

  statusDot(s: TaskStatus): string {
    return { PENDING: 'bg-neon-yellow', IN_PROGRESS: 'bg-neon-cyan', COMPLETED: 'bg-neon-green' }[s];
  }

  priorityClass(p: string): string {
    return { LOW: 'tag-low', MEDIUM: 'tag-medium', HIGH: 'tag-high' }[p] ?? '';
  }

  isOverdue(t: Task): boolean {
    return !!t.dueDate && t.status !== 'COMPLETED' && new Date(t.dueDate) < new Date();
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  timeAgo(d: string): string {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)   return 'JUST NOW';
    if (m < 60)  return `${m}M AGO`;
    const h = Math.floor(m / 60);
    if (h < 24)  return `${h}H AGO`;
    return `${Math.floor(h / 24)}D AGO`;
  }
}
