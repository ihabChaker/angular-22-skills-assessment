import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { UserService } from './user.service';

export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.component').then((c) => c.Admin),
    canActivate: [
      () => {
        const userService = inject(UserService);

        return userService.role() === 'admin' || inject(Router).createUrlTree(['/']);
      },
    ],
  },
];
