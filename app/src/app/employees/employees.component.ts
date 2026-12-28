import { httpResource } from '@angular/common/http';
import { Component, debounced, inject, linkedSignal, signal } from '@angular/core';
import { EmployeeService } from '../services/employee.service';
import { UserService } from '../services/user.service';

@Component({
  templateUrl: './employees.component.html',
})
export class Employees {
  readonly userService = inject(UserService);
  readonly disabledDelete = signal<string[]>([]);

  readonly userRole = this.userService.role;
  readonly deleted = signal<string[]>([]);
  private employeeService = inject(EmployeeService);

  userInput = signal('');
  debouncedUserInput = debounced(this.userInput, 300);

  employeesHttpResource = httpResource<string[]>(() => ({
    url: '/api/employees',
    params: {
      q: this.debouncedUserInput.value(),
    },
  }));

  employees = linkedSignal<string[]>(() => {
    if (!this.employeesHttpResource.hasValue()) {
      return [];
    }

    return this.employeesHttpResource.value();
  });

  delete(employee: string) {
    if (this.userRole() !== 'admin') {
      alert('Not allowed!');

      return;
    }

    const isConfirmed = confirm('Are you sure you want to move forward');
    if (!isConfirmed) {
      return;
    }
    this.disabledDelete.update((old) => [employee, ...old]);
    this.employeeService.delete(employee).subscribe({
      complete: () => {
        alert('Employee deleted successfully');
        this.disabledDelete.update((old) => old.filter((e) => e !== employee));
        this.employees.update((old) => old.filter((e) => e !== employee));
      },
      error: () => {
        alert('Something wrong happened, please try again later');
        this.disabledDelete.update((old) => old.filter((e) => e !== employee));
      },
    });
  }
}
