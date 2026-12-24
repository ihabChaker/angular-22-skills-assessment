import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';
import { EmployeeService } from '../services/employee.service';

type SearchState =
  | { status: 'loading' }
  | { status: 'success'; query: string; employees: string[] }
  | { status: 'error' };

@Component({
  templateUrl: './employees.component.html',
  imports: [AsyncPipe],
})
export class Employees {
  private employeeService = inject(EmployeeService);
  query$ = new Subject<string>();

  state$ = this.query$.pipe(
    startWith(''), // load the full list at first
    debounceTime(300), // wait for a pause in typing
    distinctUntilChanged(), // skip repeats
    switchMap((query) =>
      // drop the older request
      this.employeeService.fetchEmployees(query).pipe(
        map((employees): SearchState => ({ status: 'success', query, employees })),
        startWith<SearchState>({ status: 'loading' }),
        catchError(() => of<SearchState>({ status: 'error' })),
      ),
    ),
  );
}
