import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
    templateUrl: './admin.component.html'
})
export class Admin {
    salariesResource = httpResource(() => '/api/salaries');
}
