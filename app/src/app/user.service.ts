import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

type Role = 'admin' | 'user';

@Service()
export class UserService {
  private http = inject(HttpClient);
  readonly role = signal<Role | null>(null);

  login(role: Role) {
    this.http.post<{ role: Role }>(`/api/login/${role}`, {}).subscribe({
      next: (res) => this.role.set(res.role),
      error: () => alert('Login failed'),
    });
  }
}
