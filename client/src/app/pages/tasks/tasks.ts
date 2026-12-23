import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskInput, TaskStats, TaskStatus } from '../../core/models';
import { TaskFilters, TaskService } from '../../core/task.service';

@Component({
  selector: 'app-tasks',
  imports: [ReactiveFormsModule, FormsModule, DatePipe],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  private taskService = inject(TaskService);

  protected tasks = signal<Task[]>([]);
  protected stats = signal<TaskStats>({ todo: 0, in_progress: 0, done: 0, total: 0 });
  protected loading = signal(true);
  protected error = signal('');
  protected editingId = signal<string | null>(null);
  protected filters: TaskFilters = { status: '', priority: '', search: '' };

  protected readonly statusLabels: Record<TaskStatus, string> = {
    todo: 'To do',
    in_progress: 'In progress',
    done: 'Done',
  };

  protected form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    description: [''],
    priority: ['medium'],
    status: ['todo'],
    dueDate: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.taskService.list(this.filters).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load tasks. Is the API running?');
        this.loading.set(false);
      },
    });
    this.taskService.stats().subscribe((s) => this.stats.set(s));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: TaskInput = {
      ...value,
      priority: value.priority as TaskInput['priority'],
      status: value.status as TaskInput['status'],
      dueDate: value.dueDate || undefined,
    };
    const id = this.editingId();
    const request = id ? this.taskService.update(id, input) : this.taskService.create(input);
    request.subscribe({
      next: () => {
        this.cancelEdit();
        this.load();
      },
      error: (err) => this.error.set(err.error?.message ?? 'Could not save the task.'),
    });
  }

  edit(task: Task): void {
    this.editingId.set(task.id);
    this.form.setValue({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' });
  }

  setStatus(task: Task, status: TaskStatus): void {
    this.taskService.update(task.id, { status }).subscribe(() => this.load());
  }

  remove(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;
    this.taskService.remove(task.id).subscribe(() => this.load());
  }
}
