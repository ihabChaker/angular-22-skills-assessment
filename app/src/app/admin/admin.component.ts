import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { UserService } from '../user.service';

@Component({
  templateUrl: './admin.component.html',
  imports: [],
})
export class Admin {
  // admin.component.ts
  private users = inject(UserService);
  salariesResource = httpResource<number[]>(() => {
    this.users.role(); // refetch when the role changes
    return { url: '/api/salaries' };
  });
}
