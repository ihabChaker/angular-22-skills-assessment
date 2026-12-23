import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { UserService } from '../services/user.service';

@Component({
  templateUrl: './admin.component.html',
})
export class Admin {
  private users = inject(UserService);
  salariesResource = httpResource<number[]>(() => {
    this.users.role(); // refetch when the role changes
    return { url: '/api/salaries' };
  });
}
