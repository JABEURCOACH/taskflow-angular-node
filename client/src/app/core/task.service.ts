import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Task, TaskInput, TaskStats } from './models';

export interface TaskFilters {
  status?: string;
  priority?: string;
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/tasks`;

  list(filters: TaskFilters = {}): Observable<Task[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Task[]>(this.url, { params });
  }

  stats(): Observable<TaskStats> {
    return this.http.get<TaskStats>(`${this.url}/stats`);
  }

  create(input: TaskInput): Observable<Task> {
    return this.http.post<Task>(this.url, input);
  }

  update(id: string, input: TaskInput): Observable<Task> {
    return this.http.patch<Task>(`${this.url}/${id}`, input);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
