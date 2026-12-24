import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  fromEvent,
  map,
  of,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';
import { EmployeeService } from '../services/employee.service';
import { UserService } from '../services/user.service';

type SearchState =
  | { status: 'loading' }
  | { status: 'success'; query: string; employees: string[] }
  | { status: 'error' };

@Component({
  templateUrl: './employees.component.html',
  imports: [AsyncPipe],
})
export class Employees {
  readonly userService = inject(UserService);

  readonly userRole = this.userService.role;
  readonly deleted = signal<string[]>([]);
  private employeeService = inject(EmployeeService);

  query$ = new Subject<string>();

  state$ = this.query$.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((query) =>
      this.employeeService.fetchEmployees(query).pipe(
        map((employees): SearchState => ({ status: 'success', query, employees })),
        startWith<SearchState>({ status: 'loading' }),
      ),
    ),
    catchError(() => of<SearchState>({ status: 'error' })),
  );

  delete(employee: string) {
    if (this.userRole() !== 'admin') {
      alert('Not allowed!');
      console.log(this.userRole());
      return;
    }

    const isConfirmed = confirm('Are you sure you want to move forward');
    if (!isConfirmed) {
      return;
    }

    this.employeeService.delete(employee).subscribe({
      complete: () => {
        alert('Employee deleted successfully');
        this.deleted.update((val) => [...val, employee]);
      },
      error: () => {
        alert('Something wrong happened, please try again later');
      },
    });
  }
}
