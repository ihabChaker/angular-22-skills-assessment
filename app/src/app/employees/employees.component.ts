import { Component, inject, OnDestroy } from '@angular/core';
import {
  catchError,
  debounceTime,
  map,
  of,
  Subject,
  Subscription,
  switchMap,
  takeUntil,
} from 'rxjs';
import { EmployeeService } from '../services/employee.service';
import { AsyncPipe } from '@angular/common';

@Component({
  templateUrl: './employees.component.html',
  imports: [AsyncPipe],
})
export class Employees implements OnDestroy {
  employeesService = inject(EmployeeService);

  userInput$ = new Subject<string>();
  query$ = this.userInput$.asObservable().pipe(debounceTime(100));
  result$ = this.query$.pipe(switchMap((q) => this.employeesService.fetchEmployees(q)));
  querySubscription: Subscription | null = null;
  loading$ = of(true).pipe(takeUntil(this.result$));
  error$ = this.result$.pipe(catchError((err) => of(err)));

  constructor() {
    this.querySubscription = this.query$.subscribe();
  }

  ngOnDestroy(): void {
    this.querySubscription?.unsubscribe();
  }
}
