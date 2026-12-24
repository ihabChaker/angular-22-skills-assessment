import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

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

  delete(employee: string) {
    return this.http.delete<void>(`/api/employees/${employee}`);
  }
}
