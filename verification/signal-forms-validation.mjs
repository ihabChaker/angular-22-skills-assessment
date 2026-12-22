import {JSDOM} from 'jsdom';
const dom = new JSDOM('');
for (const k of ['window','document','Node','Element','HTMLElement','Event']) globalThis[k] = k==='window'?dom.window:dom.window[k];
await import('@angular/compiler');
const {createApplication} = await import('@angular/platform-browser');
const {signal, Injector, APP_ID, runInInjectionContext} = await import('@angular/core');
const {form, email, required, minLength, validate} = await import('@angular/forms/signals');
const injector = (await createApplication()).injector;
const m = signal({email:'', password:'', confirm:''});
const f = runInInjectionContext(injector, () => form(m, s => {
  email(s.email); required(s.email); minLength(s.password, 8);
  validate(s.confirm, ({value, valueOf}) => value() === valueOf(s.password) ? undefined : {kind:'mismatch', message:'Passwords do not match'});
}));
const show = () => console.log(JSON.stringify(m()), 'invalid:', f().invalid(), 'email:', f.email().errors().map(e=>[e.kind,e.message]), 'pw:', f.password().errors().map(e=>[e.kind,e.message]), 'confirm:', f.confirm().errors().map(e=>e.kind));
show();
m.set({email:'a@b.co', password:'', confirm:''}); show();
m.set({email:'a@b.co', password:'abc', confirm:'abd'}); show();
