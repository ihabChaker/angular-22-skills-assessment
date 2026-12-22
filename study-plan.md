# Angular 22 assessment and study plan

## Results: 69/160 (43%)

| Round | Area | Score |
|---|---|---|
| 1 | Reactivity and change detection | 16/32 (50%) |
| 2 | Components, templates, DI | 18/28 (64%) |
| 3 | HTTP, RxJS, errors | 4.5/24 (19%) |
| 4 | Routing and forms | 8/20 (40%) |
| 5 | Testing, performance, SSR | 6/16 (38%) |
| 6 | Security, accessibility, architecture | 6.5/20 (33%) |
| 7 | Code review | 10/20 (50%) |

These are judgement-based scores from short questions, not a certification.

**Strengths:** you reach for modern APIs (signals, `model()`, Signal Forms, `@defer`, injection tokens), you spot leaks, and you say when you don't know.

## Study plan (about 6 weeks)

Each week ends with a check you should pass without looking anything up.

### Week 1: security
Read: https://angular.dev/best-practices/security
- Build login with an `HttpOnly` cookie, a route guard and an interceptor.
- Learn XSS, CSRF and sanitization. The server enforces permissions.
- **Check:** explain why a guard protects no data.

### Week 2: HTTP, RxJS and errors
Read: https://angular.dev/guide/http
- `subscribe` and cold observables; `switchMap`, `concatMap`, `mergeMap`, `exhaustMap`; where `catchError` goes.
- `httpResource` for reads, `HttpClient` for writes. Handle loading, empty, error and success.
- **Check:** write a search and a delete that behave correctly when the network fails.

### Week 3: signals and DI
Read: https://angular.dev/guide/signals and https://angular.dev/guide/di
- Dynamic dependencies, caching, reference equality, `linkedSignal`, injection context.
- **Check:** redo Q1, Q2, Q3, Q6 and Q12.

### Week 4: routing and forms
Read: https://angular.dev/guide/routing and https://angular.dev/guide/forms
- Write routes, guards and input binding by hand, without pasting.
- Signal Forms: messages, cross-field validation, submission, server errors.
- **Check:** build a registration form with matching passwords from a blank file.

### Week 5: testing
Read: https://angular.dev/guide/testing
- Component tests through the DOM, `HttpTestingController`, router tests.
- **Check:** test success and failure for your week 2 search and delete.

### Week 6: performance, SSR and operations
Read: https://angular.dev/guide/performance and https://angular.dev/guide/ssr
- Profile with throttled network and CPU, analyze the bundle, set budgets.
- Turn on SSR, fix browser-only code, add error monitoring.
- **Check:** explain what you measured before and after one improvement.

## Capstone: an order management app

It is done when:
- Users log in, and the server enforces roles.
- The order list is lazy loaded, with search, paging and loading, empty and error states.
- Create and edit use validated forms and show server errors.
- It works with a keyboard only.
- Tests cover success and failure paths.
- Production errors reach a monitoring tool.

## Round 7 reference solution

Not compiled or run.

```ts
@Component({
  selector: 'app-orders',
  template: `
    <input #box aria-label="Search orders" (input)="query.set(box.value)">

    @if (deleteFailed()) { <p role="alert">Could not delete the order.</p> }

    @if (orders.error()) {
      <p role="alert">Could not load orders.</p>
    } @else if (orders.hasValue()) {
      @for (order of orders.value(); track order.id) {
        <p>{{ order.title }}</p>
        <button type="button" (click)="remove(order)">Delete {{ order.title }}</button>
        <div [innerHTML]="order.note"></div>
      } @empty {
        <p>No orders.</p>
      }
    } @else {
      <p>Loading…</p>
    }
  `,
})
export class Orders {
  private http = inject(HttpClient);
  query = signal('');
  private debouncedQuery = debounced(this.query, 300); // experimental in v22
  orders = httpResource<Order[]>(() => ({
    url: '/api/orders',
    params: { q: this.debouncedQuery.value() },
  }));
  deleteFailed = signal(false);

  constructor() {
    const id = setInterval(() => this.orders.reload(), 5000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  remove(order: Order) {
    if (!confirm(`Delete ${order.title}?`)) return;
    this.deleteFailed.set(false);
    this.http.delete(`/api/orders/${order.id}`).subscribe({
      next: () => this.orders.reload(),
      error: () => this.deleteFailed.set(true),
    });
  }
}
```
