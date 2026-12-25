import { WatchImageComponent } from '../shared/watch-image';
import {Component,inject,signal} from '@angular/core';
import {AsyncPipe,CurrencyPipe} from '@angular/common';
import {ActivatedRoute,RouterLink,Router} from '@angular/router';
import {switchMap,catchError,of,tap,finalize} from 'rxjs';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { ReservationService } from '../core/reservation.service';
import { apiError } from '../core/api-error';
import { Watch } from '../core/watch';
import {WatchService} from '../core/watch.service';
import {WishlistService} from '../core/wishlist.service';
import {WatchFaceComponent} from '../shared/watch-face';
@Component({selector:'app-details',imports:[WatchImageComponent,RouterLink,AsyncPipe,CurrencyPipe,WatchFaceComponent,ReactiveFormsModule],template:`
<section class="container page"><a class="text-link" routerLink="/collection">← All timepieces</a>
@if(loading()){<p>Loading timepiece…</p>}
@if(watchError()){<p class="error" role="alert">{{watchError()}}</p>}
@if(watch$|async;as watch){
<div class="detail-grid"><div class="visual-column"><div class="detail-visual">@if(showPreview()){<app-watch-face [dial]="selectedDial()||watch.dial" [metal]="watch.metal" [strap]="watch.strap" [live]="true"/>}@else{<app-watch-image class="detail-photo" [watch]="watch" />}</div><button class="preview-toggle" (click)="showPreview.set(!showPreview())">{{showPreview()?'View product image':'Open interactive dial preview'}}</button></div>
<div><span class="eyebrow">{{watch.series}}</span><h1>{{watch.name}}</h1><div class="detail-price">{{watch.price|currency:'EUR':'symbol':'1.0-0'}}</div><p class="intro">{{watch.description}}</p>
<p class="eyebrow dial-title">Explore dial finishes</p><div class="swatches">@if (!hasStandardDial(watch.dial)) {
  <button [style.background]="watch.dial" [class.selected]="!selectedDial() || selectedDial() === watch.dial"
    aria-label="Original dial" [attr.aria-pressed]="!selectedDial() || selectedDial() === watch.dial"
    (click)="selectedDial.set(watch.dial);showPreview.set(true)"></button>
}
@for(dial of dials;track dial.hex){<button [style.background]="dial.hex" [class.selected]="(selectedDial()||watch.dial)===dial.hex" [attr.aria-label]="dial.name" [attr.aria-pressed]="(selectedDial()||watch.dial)===dial.hex" (click)="selectedDial.set(dial.hex);showPreview.set(true)"></button>}</div>
<button class="button dark-button" (click)="wishlist.toggle(watch.id)">{{wishlist.has(watch.id)?'Remove from favorites':'Save to favorites'}} <span>{{wishlist.has(watch.id)?'♥':'♡'}}</span></button>
<a class="button outline-neutral compare-link" routerLink="/compare" [queryParams]="{first:watch.id}">Compare this watch ↗</a>
<div class="reservation-form"><h3>Reserve this timepiece</h3><p>Request a reservation. No payment is required.</p>
@if(auth.user()){<form [formGroup]="form" (ngSubmit)="reserve(watch)"><label>Request note (optional)<textarea formControlName="note" rows="3" placeholder="Tell us about your preference or appointment."></textarea></label>@if(form.controls.note.touched&&form.controls.note.invalid){<p class="error">Maximum 500 characters.</p>}<button class="button gold-button" type="submit" [disabled]="busy()">{{busy()?'Submitting…':'Request reservation'}} ↗</button></form>}@else{<a class="button gold-button" routerLink="/login" [queryParams]="{returnUrl:'/collection/'+watch.id}">Sign in to reserve ↗</a>}
@if(reservationError()){<p class="error" role="alert">{{reservationError()}}</p>}@if(reservationSuccess()){<p class="success" role="status">Reservation requested. <a class="text-link" routerLink="/account">View status</a></p>}</div>
<dl><div><dt>Movement</dt><dd>{{watch.movement}}</dd></div><div><dt>Case material</dt><dd>{{watch.caseMaterial}}</dd></div><div><dt>Diameter</dt><dd>{{watch.diameter}} mm</dd></div><div><dt>Power reserve</dt><dd>{{watch.reserve}} hrs</dd></div><div><dt>Water resistance</dt><dd>{{watch.water}} m</dd></div></dl></div></div>
}@else if(!loading()&&!watchError()){<h1>Timepiece not found.</h1><a routerLink="/collection">Return to collection</a>}</section>`,styles:[`
.detail-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(30px,6vw,90px);margin-top:35px;align-items:start}.detail-visual{background:radial-gradient(ellipse,#fbf6e9,#dfd6c5);display:grid;place-items:center;min-height:570px}.preview-toggle{width:100%;margin-top:10px;background:transparent;border:1px solid #cfc5b5;padding:12px;color:#5f5547}.detail-visual app-watch-face{width:min(65%,300px)}.detail-grid h1{margin:12px 0;font-size:clamp(58px,6vw,84px)}.detail-price{font-size:22px;margin-bottom:20px}.dial-title{margin-top:26px}.swatches{display:flex;gap:12px;margin:15px 0 28px}.swatches button{height:34px;width:34px;border:2px solid #f5f1e8;outline:1px solid #b4a89a;border-radius:50%;cursor:pointer}.swatches button.selected{outline:2px solid #8b6944}.compare-link{margin-top:12px}.reservation-form{padding:24px 0;border-bottom:1px solid #d6cec0}.reservation-form h3{font-size:30px}.reservation-form p{font-size:13px;line-height:1.7;color:#716b61}.reservation-form form{display:grid;gap:12px}.detail-grid .button{width:100%;justify-content:space-between}dl{margin-top:30px}dl div{display:flex;justify-content:space-between;border-bottom:1px solid #d6cec0;padding:14px 0;font-size:14px}dt{color:#776f63}dd{margin:0;font-weight:500}@media(max-width:700px){.detail-grid{grid-template-columns:1fr}.detail-visual{min-height:400px}.detail-visual app-watch-face{width:220px}}
`]})
export class DetailsComponent {
 private readonly service=inject(WatchService);
 readonly auth=inject(AuthService);private readonly reservation=inject(ReservationService);private readonly fb=inject(FormBuilder);
 readonly loading=signal(true);readonly watchError=signal('');readonly selectedDial=signal('');readonly showPreview=signal(false);
 readonly reservationError=signal('');readonly reservationSuccess=signal(false);readonly busy=signal(false);
 readonly form=this.fb.nonNullable.group({note:['',Validators.maxLength(500)]});
 readonly watch$=inject(ActivatedRoute).paramMap.pipe(switchMap(p=>{this.loading.set(true);this.watchError.set('');this.selectedDial.set('');this.showPreview.set(false);this.reservationSuccess.set(false);this.reservationError.set('');return this.service.getWatch(p.get('id')??'').pipe(tap(()=>this.loading.set(false)),catchError(e=>{this.watchError.set(apiError(e));this.loading.set(false);return of(null)}));}));
 readonly wishlist=inject(WishlistService);
 readonly dials=[{name:'Ivory',hex:'#e8d8b6'},{name:'Ocean blue',hex:'#143b50'},{name:'Onyx',hex:'#171b19'}];
 hasStandardDial(color: string) { return this.dials.some(dial => dial.hex === color); }
 reserve(watch:Watch){if(this.busy())return;this.form.markAllAsTouched();if(this.form.invalid)return;this.busy.set(true);this.reservationError.set('');this.reservationSuccess.set(false);
 this.reservation.create(watch.id,this.selectedDial()||watch.dial,this.form.getRawValue().note).pipe(finalize(()=>this.busy.set(false))).subscribe({next:()=>{this.reservationSuccess.set(true);this.form.reset()},error:e=>this.reservationError.set(apiError(e))});}
}
