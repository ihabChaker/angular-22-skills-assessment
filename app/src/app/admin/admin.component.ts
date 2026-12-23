import { JsonPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  templateUrl: './admin.component.html',
  imports: [JsonPipe],
})
export class Admin {
  salariesResource = httpResource(() => '/api/salaries');
}
