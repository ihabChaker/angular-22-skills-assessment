# Assessment questions, scores and answers

Questions are condensed from the session. To retest yourself, answer before opening the answer block under each one. Scores and the study plan are in [study-plan.md](study-plan.md).

## Round 1: reactivity and change detection (16/32)

**Q1 (2/4).** What is logged, in order?
```ts
const count = signal(1);
const doubled = computed(() => { console.log('compute'); return count() * 2; });
count.set(2);
count.set(3);
console.log('A');
console.log(doubled());
console.log(doubled());
```
<details><summary>Answer</summary>

`A, compute, 6, 6`. The second read is cached.
</details>

**Q2 (0/4).** `label = computed(() => this.showName() ? this.name() : 'anonymous')`. `showName` is `false` and `label()` has been read once. After `name.set('Sam')`, does it rerun on the next read?

<details><summary>Answer</summary>

No. `name()` was not read in the last run, so it is not a dependency.
</details>

**Q3 (2/4).** What is on screen after one click?
```ts
@Component({
  selector: 'app-cart',
  template: `
    <button (click)="add()">Add</button>
    <p>Count: {{ count() }}</p>
    @for (item of items(); track $index) { <li>{{ item }}</li> }
  `,
})
export class Cart {
  items = signal<string[]>([]);
  count = computed(() => this.items().length);
  add() { this.items().push('apple'); }
}
```
<details><summary>Answer</summary>

"apple" and "Count: 0". The click reruns the template, but `count` stays cached because the array reference did not change. Fix: `this.items.update(list => [...list, 'apple'])`.
</details>

**Q4 (4/4).** In a default Angular 22 app, what shows after 2 seconds?
```ts
@Component({ selector: 'app-status', template: `{{ message }}` })
export class Status {
  message = 'Loading';
  constructor() { setTimeout(() => (this.message = 'Done'), 1000); }
}
```
<details><summary>Answer</summary>

"Loading". Nothing tells Angular that the plain field changed. Use a signal.
</details>

**Q5 (3/4).** Review `effect(() => this.fullName.set(`${this.first()} ${this.last()}`))`, and give a good use of `effect`.

<details><summary>Answer</summary>

Use `computed`. `effect` suits side effects such as `localStorage`, analytics or a non-Angular chart library.
</details>

**Q6 (1/4).** `options = input.required<Option[]>()`. The first option is selected by default. When options change, keep the selection if its `id` still exists.

<details><summary>Answer</summary>

```ts
selected = linkedSignal<Option[], Option | undefined>({
  source: this.options,
  computation: (options, previous) =>
    options.find(o => o.id === previous?.value?.id) ?? options[0],
});
```
</details>

**Q7 (1.5/4).** What is wrong?
```ts
userId = input.required<string>();
user$ = this.http.get<User>(`/api/users/${this.userId()}`);
```
<details><summary>Answer</summary>

The required input has no value during field initialization (NG0950), and a one-time read would not react to changes. Use `httpResource<User>(() => `/api/users/${this.userId()}`)`.
</details>

**Q8 (2.5/4).** Write a search box for `/api/products?q=`: debounced, never stale, with loading and error states.

<details><summary>Answer</summary>

```ts
query = signal('');
debouncedQuery = debounced(this.query, 300); // returns a Resource; experimental
products = httpResource<Product[]>(() => {
  const q = this.debouncedQuery.value();
  return q ? { url: '/api/products', params: { q } } : undefined;
});
```
</details>

## Round 2: components, templates, DI (18/28)

**Q9 (4/4).** `a = signal(1)`, `b = signal(2)`, `useA = signal(true)`, `r = computed(() => { console.log('run'); return useA() ? a() : b(); })`. Then `r(); b.set(10); r(); useA.set(false); r(); a.set(5); r();`. How many logs, and what is returned?

<details><summary>Answer</summary>

Two logs. Returns 1, 1, 10, 10.
</details>

**Q10 (2/4).** Write a stepper with a two-way bound quantity and `min` defaulting to 1, plus parent usage.

<details><summary>Answer</summary>

`min = input(1)`, `quantity = model.required<number>()`, updates clamped with `Math.max(this.min(), q + delta)`. Parent: `<app-stepper [(quantity)]="qty" [min]="2" />`, where `qty` is a signal.
</details>

**Q11 (3.5/4).** Two sibling tabs each declare `providers: [FilterStore]`. How many instances, which does a child get, and how does this differ from a root service?

<details><summary>Answer</summary>

Two. A child gets its own tab's instance, which is destroyed with the tab. A root service lives as long as the app.
</details>

**Q12 (0/4).** Why does `save() { inject(Router).navigate(['/done']); }` throw?

<details><summary>Answer</summary>

`inject()` needs an injection context (NG0203). Use a field: `private router = inject(Router)`.
</details>

**Q13 (2.5/4).** A sortable table tracks by `$index`, and rows hold editable inputs. What goes wrong?

<details><summary>Answer</summary>

Row state stays in its position and ends up next to a different user. Track `user.id`.
</details>

**Q14 (2.5/4).** Defer a heavy chart below the fold, with loading and error states. What prevents a separate chunk?

<details><summary>Answer</summary>

`@defer (on viewport)` with `@placeholder` (a single element), `@loading` and `@error`. No split if the chart is not standalone or is referenced outside the block in the same file.
</details>

**Q15 (3.5/4).** Provide a per-environment API base URL through DI.

<details><summary>Answer</summary>

`new InjectionToken<string>('BASE_URL')`, provided in `app.config.ts`, read with `inject(BASE_URL)`.
</details>

## Round 3: HTTP, RxJS, errors (4.5/24)

**Q16 (0/4).** Write an auth interceptor. What is the risk of adding the token to every request?

<details><summary>Answer</summary>

The token can leak to third parties.
```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```
</details>

**Q17 (0/4).** Pick `switchMap`, `concatMap`, `mergeMap` or `exhaustMap` for: a double-clicked Save, autocomplete, ordered edits, independent deletes.

<details><summary>Answer</summary>

`exhaustMap`, `switchMap`, `concatMap`, `mergeMap`.
</details>

**Q18 (0/4).** Why does search stop after one error in `query$.pipe(switchMap(q => api.search(q)), catchError(() => of([])))`?

<details><summary>Answer</summary>

The outer stream ends. Put `catchError` on the inner request, inside `switchMap`.
</details>

**Q19 (0.5/4).** `total = computed(() => this.products.value().length)` on an `httpResource`: what happens while loading and on failure?

<details><summary>Answer</summary>

Both throw. Guard with `this.products.hasValue()`.
</details>

**Q20 (2/4).** `const save$ = http.post(...)` is subscribed twice. How many requests? Would you submit a form with `httpResource`?

<details><summary>Answer</summary>

Two, one per subscription. No: `httpResource` is for reads.
</details>

**Q21 (2/4).** Fix `ngOnInit() { interval(5000).subscribe(() => this.refresh()); }`.

<details><summary>Answer</summary>

Pipe `takeUntilDestroyed(this.destroyRef)`.
</details>

## Round 4: routing and forms (8/20)

**Q22 (1.5/4).** Lazy load `/users/:id` and read the id.

<details><summary>Answer</summary>

`{ path: 'users/:id', loadComponent: () => import('./user').then(m => m.UserPage) }`, `withComponentInputBinding()`, `id = input.required<string>()`.
</details>

**Q23 (0/4).** Does an admin guard secure the admin data?

<details><summary>Answer</summary>

No. The server must check permissions on every request.
</details>

**Q24 (3.5/4).** Going from `/users/1` to `/users/2`, is the component recreated?

<details><summary>Answer</summary>

No. React to the parameter rather than reading it once.
</details>

**Q25 (2.5/4).** Build a login form: required valid email, password of at least 8 characters, submit disabled while invalid.

<details><summary>Answer</summary>

In Signal Forms, add `required` to the password (`minLength` accepts an empty value), give validators a `message`, show errors once `touched()`, and disable the button while `loginForm().invalid()`.
</details>

**Q26 (0.5/4).** Validate that two password fields match.

<details><summary>Answer</summary>

```ts
validate(schema.confirmPassword, ({ value, valueOf }) =>
  value() === valueOf(schema.password)
    ? undefined
    : { kind: 'mismatch', message: 'Passwords do not match' });
```
</details>

## Round 5: testing, performance, SSR (6/16)

**Q27 (3/4).** Test that the stepper never goes below `min`.

<details><summary>Answer</summary>

Interact through the DOM (or a harness), assert the value and that the minus button is disabled at `min`.
</details>

**Q28 (1/4).** Test an `HttpClient` service without a server.

<details><summary>Answer</summary>

`provideHttpClientTesting()` and `HttpTestingController`: `expectOne`, `flush`, `verify`.
</details>

**Q29 (2/4).** The app takes 8 seconds to load on mobile. What do you do?

<details><summary>Answer</summary>

Measure with network and CPU throttling and Lighthouse, analyze the bundle, then lazy routes, `@defer`, `NgOptimizedImage`, budgets, SSR.
</details>

**Q30 (0/4).** What does `localStorage` in a constructor do under SSR? What is hydration?

<details><summary>Answer</summary>

It errors on the server; read it in `afterNextRender()`. Hydration reuses the server-rendered DOM and attaches behaviour to it.
</details>

## Round 6: security, accessibility, architecture (6.5/20)

**Q31 (0/4).** Is `[innerHTML]="userComment"` safe?

<details><summary>Answer</summary>

Angular sanitizes it by default. `bypassSecurityTrustHtml` removes that protection.
</details>

**Q32 (0/4).** Auth token in `localStorage` or a cookie?

<details><summary>Answer</summary>

Usually an `HttpOnly`, `Secure`, `SameSite` cookie, with CSRF protection.
</details>

**Q33 (3/4).** What is wrong with `<div (click)="delete()">🗑</div>`?

<details><summary>Answer</summary>

No keyboard or screen reader support. Use a `button` with an `aria-label`.
</details>

**Q34 (0.5/4).** Organize a 40-screen app and its state.

<details><summary>Answer</summary>

Folders by feature; local state first, then signal services, then a store when updates get complex.
</details>

**Q35 (3/4).** How do you learn about and debug production errors?

<details><summary>Answer</summary>

A monitoring tool connected through `ErrorHandler`, private source maps, release tags, no personal data in logs.
</details>

## Round 7: code review (10/20)

```ts
@Component({
  selector: 'app-orders',
  template: `
    <input (input)="search($event.target.value)">
    @for (order of orders; track $index) {
      <div (click)="remove(order)">{{ order.title }}</div>
      <div [innerHTML]="order.note"></div>
    }
  `,
})
export class Orders implements OnInit {
  private http = inject(HttpClient);
  orders: Order[] = [];
  ngOnInit() {
    this.load('');
    setInterval(() => this.load(''), 5000);
  }
  search(q: string) { this.load(q); }
  load(q: string) {
    this.http.get<Order[]>('/api/orders?q=' + q).subscribe(res => (this.orders = res));
  }
  remove(order: Order) {
    this.orders.splice(this.orders.indexOf(order), 1);
    this.http.delete('/api/orders/' + order.id);
  }
}
```
<details><summary>Answer</summary>

Delete is never sent; polling overwrites search results and responses can arrive out of order; the interval leaks; `orders` is not a signal; no loading or error states; no debounce or URL encoding; `track $index`; clickable `div`; no delete confirmation; `$event.target.value` fails strict templates. A reference solution is in [study-plan.md](study-plan.md).
</details>
