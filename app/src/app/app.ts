import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  private users = inject(UserService);
  userLogin() {
    this.users.login('user');
  }

  adminLogin() {
    this.users.login('admin');
  }
}
