import {JSDOM} from 'jsdom';
const dom = new JSDOM('<app-cart></app-cart><app-status></app-status>');
for (const k of ['window','document','Node','Element','HTMLElement','Event']) globalThis[k] = k==='window'?dom.window:dom.window[k];
await import('@angular/compiler');
const {Component, signal, computed, VERSION} = await import('@angular/core');
const {bootstrapApplication} = await import('@angular/platform-browser');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
console.log(VERSION.full);
class Cart { items = signal([]); count = computed(()=>this.items().length); add(){ this.items().push('apple') } }
Component({selector:'app-cart', template:`<button (click)="add()">Add</button><p>Count: {{ count() }}</p>@for (item of items(); track $index) {<li>{{ item }}</li>}`})(Cart);
class Status { message='Loading'; constructor(){ setTimeout(()=>this.message='Done',100) } }
Component({selector:'app-status', template:'{{ message }}'})(Status);
await bootstrapApplication(Cart); await bootstrapApplication(Status); await sleep(50);
document.querySelector('button').click(); await sleep(300);
console.log(document.querySelector('app-cart').innerHTML);
console.log(document.querySelector('app-status').textContent);
