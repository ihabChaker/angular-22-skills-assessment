import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';

type Role = 'admin' | 'user';

@Service()
export class UserService {
  private http = inject(HttpClient);
  readonly role = signal<Role | null>(null);

  fetchRole() {
    return this.http.get<Role>('/api/me').pipe(tap((role) => this.role.set(role)));
  }

  login(role: Role) {
    this.http.post<{ role: Role }>(`/api/login/${role}`, {}).subscribe({
      next: (res) => {
        this.role.set(res.role);
        alert('Login successful');
      },
      error: () => alert('Login failed'),
    });
  }
}
