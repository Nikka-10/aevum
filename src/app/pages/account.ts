import { Component,inject,signal } from '@angular/core';
import { CurrencyPipe,DatePipe,TitleCasePipe } from '@angular/common';
import { Router,RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Reservation,ReservationService } from '../core/reservation.service';
import { apiError } from '../core/api-error';
@Component({selector:'app-account',imports:[CurrencyPipe,DatePipe,TitleCasePipe,RouterLink],template:`
<section class="container page"><div class="section-heading"><div><span class="eyebrow">Your account</span><h1>Hello, <em>{{auth.user()?.name}}.</em></h1><p class="intro">{{auth.user()?.email}}</p></div><button class="button dark-button" (click)="logout()">Sign out ↗</button></div>
<div class="section-heading"><h2>Reservations</h2><a routerLink="/collection" class="text-link">Explore collection ↗</a></div>
@if(error()){<p class="error" role="alert">{{error()}}</p>}
@if(loading()){<p>Loading reservations…</p>}@else{
 @for(r of reservations();track r.id){<article class="reservation-row"><div><h3>{{r.watchName}}</h3><p>{{r.createdAt|date:'mediumDate'}} · {{r.price|currency:'EUR':'symbol':'1.0-0'}}</p><p><span class="dial-chip" [style.background]="r.dial"></span> Selected dial</p>@if(r.note){<p>{{r.note}}</p>}</div><div><span class="status" [class]="'status '+r.status">{{r.status|titlecase}}</span>@if(r.status==='pending'||r.status==='approved'){<button class="button outline-neutral" [disabled]="busy()" (click)="cancel(r.id)">Cancel reservation</button>}</div></article>}@empty{<div class="panel"><h3>No reservations yet.</h3><p class="intro">Choose a timepiece to make your first reservation.</p><a class="button dark-button" routerLink="/collection">Discover watches ↗</a></div>}
}
<p><a class="text-link" routerLink="/favorites">View saved timepieces ↗</a></p></section>`,styles:[`
.reservation-row{display:flex;justify-content:space-between;gap:18px;padding:26px 0;border-bottom:1px solid #d7ccbc}.reservation-row h3{font-size:34px}.reservation-row p{font-size:14px;color:#6a6257}.reservation-row>div:last-child{display:flex;align-items:end;flex-direction:column;gap:14px}.dial-chip{width:15px;height:15px;border-radius:50%;display:inline-block;border:1px solid #aa9d8b;vertical-align:middle}
`]})
export class AccountComponent{
 readonly auth=inject(AuthService);private service=inject(ReservationService);private router=inject(Router);
 readonly reservations=signal<Reservation[]>([]);readonly error=signal('');readonly loading=signal(true);readonly busy=signal(false);
 constructor(){this.service.list().subscribe({next:r=>{this.reservations.set(r);this.loading.set(false)},error:e=>{this.error.set(apiError(e));this.loading.set(false)}});}
 cancel(id:number){if(this.busy()||!window.confirm('Cancel this reservation?'))return;this.busy.set(true);this.error.set('');this.service.cancel(id).subscribe({next:r=>{this.reservations.update(list=>list.map(x=>x.id===r.id?r:x));this.busy.set(false)},error:e=>{this.error.set(apiError(e));this.busy.set(false)}});}
 logout(){this.auth.logout().subscribe({next:()=>this.router.navigateByUrl('/'),error:e=>{this.auth.clear();this.router.navigateByUrl('/');}});}
}
