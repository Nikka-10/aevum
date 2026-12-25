import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { apiError } from '../core/api-error';
import { finalize } from 'rxjs';
@Component({selector:'app-auth',imports:[ReactiveFormsModule,RouterLink],template:`
<section class="container page auth-layout">
 <div class="auth-image"><div><span class="eyebrow gold">AEVUM</span><h2>Make time<br><em>your own.</em></h2></div></div>
 <div class="auth-panel"><span class="eyebrow">Your account</span><h1>{{registering?'Create account.':'Welcome back.'}}</h1>
 <p class="intro">{{registering?'Join AEVUM to reserve your favorite timepieces.':'Sign in to manage your reservations.'}}</p>
 <form [formGroup]="form" (ngSubmit)="submit()">
 @if(registering){<label>Name<input formControlName="name" autocomplete="name" placeholder="Your name"></label>@if(form.controls.name.touched&&form.controls.name.invalid){<small class="error">Please enter your name.</small>}}
 <label>Email<input formControlName="email" type="email" autocomplete="email" placeholder="you@example.com"></label>
 @if(form.controls.email.touched&&form.controls.email.invalid){<small class="error">Enter a valid email address.</small>}
 <label>Password<input formControlName="password" type="password" [attr.autocomplete]="registering?'new-password':'current-password'" placeholder="At least 8 characters"></label>
 @if(form.controls.password.touched&&form.controls.password.invalid){<small class="error">Password must be 8–128 characters.</small>}
 @if(error()){<p class="error" role="alert">{{error()}}</p>}
 <button class="button dark-button" type="submit" [disabled]="busy()">{{busy()?'Please wait…':registering?'Create account':'Sign in'}} ↗</button>
 </form>
 <p class="auth-switch">{{registering?'Already have an account?':'New to AEVUM?'}} <a class="text-link" [routerLink]="registering?'/login':'/register'" [queryParamsHandling]="'preserve'">{{registering?'Sign in':'Create an account'}}</a></p></div>
</section>`,styles:[`
.auth-layout{display:grid;grid-template-columns:1fr 1fr;gap:clamp(30px,6vw,90px);align-items:stretch}.auth-image{min-height:540px;background:linear-gradient(0deg,#111310d9,transparent 55%),url(/images/watch-collection.png) right center/auto 100% no-repeat;display:flex;align-items:end;padding:36px;color:#f5f1e8}.auth-image h2{margin-top:12px;color:white}.auth-image em{color:#e0c48d}.auth-panel{align-self:center;padding:20px 0}.auth-panel h1{font-size:clamp(50px,5vw,78px)}.auth-panel form{display:grid;gap:16px;margin:30px 0}.auth-panel .button{width:100%;justify-content:space-between;margin-top:8px}.auth-switch{font-size:13px;line-height:2}.auth-switch a{margin-left:6px}@media(max-width:750px){.auth-layout{grid-template-columns:1fr}.auth-image{min-height:270px}.auth-panel{padding:0}}
`]})
export class AuthComponent{
 private auth=inject(AuthService);private route=inject(ActivatedRoute);private router=inject(Router);private fb=inject(FormBuilder);
 readonly registering=this.route.snapshot.data['register']===true;
 readonly form=this.fb.nonNullable.group({name:['',this.registering?[Validators.required,Validators.maxLength(80)]:[]],email:['',[Validators.required,Validators.email,Validators.maxLength(254)]],password:['',[Validators.required,Validators.minLength(8),Validators.maxLength(128)]]});
 readonly busy=signal(false);readonly error=signal('');
 submit(){if(this.busy())return;this.form.markAllAsTouched();if(this.form.invalid)return;
  this.busy.set(true);this.error.set('');const {name,email,password}=this.form.getRawValue();
  (this.registering?this.auth.register(name,email,password):this.auth.login(email,password)).pipe(finalize(()=>this.busy.set(false))).subscribe({next:s=>{const requested=this.route.snapshot.queryParamMap.get('returnUrl');const target=requested?.startsWith('/')&&!requested.startsWith('//')?requested:(s.user.role==='admin'?'/admin':'/account');this.router.navigateByUrl(target);},error:e=>this.error.set(apiError(e))});
 }
}
