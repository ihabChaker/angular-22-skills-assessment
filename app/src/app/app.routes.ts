import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { UserService } from './services/user.service';

export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.component').then((c) => c.Admin),
    canActivate: [
      () => {
        const userService = inject(UserService);
        const home = inject(Router).createUrlTree(['/']);
        return userService.fetchRole().pipe(
          map((role) => role === 'admin' || home),
          catchError(() => of(home)),
        );
      },
    ],
  },
  {
    path: 'employees',
    loadComponent: () => import('./employees/employees.component').then((c) => c.Employees),
  },
];
