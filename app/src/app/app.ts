import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  http = inject(HttpClient);
  userLogin() {
    this.http.post('/api/login/user', {}).subscribe((res) => {
      console.log(res);
      alert('User logged in successfully');
    });
  }

  adminLogin() {
    this.http.post('/api/login/admin', {}).subscribe((res) => {
      console.log(res);
      alert('Admin logged in successfully');
    });
  }
}
