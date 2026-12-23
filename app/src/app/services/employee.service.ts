import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';

type Role = 'admin' | 'user';

@Service()
export class EmployeeService {
  private http = inject(HttpClient);

  fetchEmployees(q: string) {
    return this.http.get<string[]>('/api/employees', {
      params: {
        q,
      },
    });
  }
}
