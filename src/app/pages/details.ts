import {Component,inject,signal} from '@angular/core';
import {AsyncPipe,CurrencyPipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {switchMap} from 'rxjs';
import {WatchService} from '../core/watch.service';
import {WishlistService} from '../core/wishlist.service';
import {WatchFaceComponent} from '../shared/watch-face';
@Component({selector:'app-details',imports:[RouterLink,AsyncPipe,CurrencyPipe,WatchFaceComponent],template:`
<section class="container page"><a class="text-link" routerLink="/collection">← All timepieces</a>
@if(watch$|async;as watch){
<div class="detail-grid"><div class="visual-column"><div class="detail-visual">@if(showPreview()){<app-watch-face [dial]="selectedDial()||watch.dial" [metal]="watch.metal" [strap]="watch.strap" [live]="true"/>}@else{<div class="detail-photo" [style.background-position]="watch.photoPosition+' center'" role="img" [attr.aria-label]="watch.name+' luxury watch'"></div>}</div><button class="preview-toggle" (click)="showPreview.set(!showPreview())">{{showPreview()?'View product image':'Open interactive dial preview'}}</button></div>
<div><span class="eyebrow">{{watch.series}}</span><h1>{{watch.name}}</h1><div class="detail-price">{{watch.price|currency:'EUR':'symbol':'1.0-0'}}</div><p class="intro">{{watch.description}}</p>
<p class="eyebrow dial-title">Explore dial finishes</p><div class="swatches">@for(dial of dials;track dial.hex){<button [style.background]="dial.hex" [class.selected]="(selectedDial()||watch.dial)===dial.hex" [attr.aria-label]="dial.name" [attr.aria-pressed]="(selectedDial()||watch.dial)===dial.hex" (click)="selectedDial.set(dial.hex);showPreview.set(true)"></button>}</div>
<button class="button dark-button" (click)="wishlist.toggle(watch.id)">{{wishlist.has(watch.id)?'Remove from favorites':'Save to favorites'}} <span>{{wishlist.has(watch.id)?'♥':'♡'}}</span></button>
<dl><div><dt>Movement</dt><dd>{{watch.movement}}</dd></div><div><dt>Case material</dt><dd>{{watch.caseMaterial}}</dd></div><div><dt>Diameter</dt><dd>{{watch.diameter}} mm</dd></div><div><dt>Power reserve</dt><dd>{{watch.reserve}} hrs</dd></div><div><dt>Water resistance</dt><dd>{{watch.water}} m</dd></div></dl></div></div>
}@else{<h1>Timepiece not found.</h1><a routerLink="/collection">Return to collection</a>}</section>`,styles:[`
.detail-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(30px,6vw,90px);margin-top:35px;align-items:start}.detail-visual{background:radial-gradient(ellipse,#fbf6e9,#dfd6c5);display:grid;place-items:center;min-height:570px}.detail-photo{width:100%;aspect-ratio:1;background-image:url(/images/watch-collection.png);background-size:300% 100%;background-repeat:no-repeat}.preview-toggle{width:100%;margin-top:10px;background:transparent;border:1px solid #cfc5b5;padding:12px;color:#5f5547}.detail-visual app-watch-face{width:min(65%,300px)}.detail-grid h1{margin:12px 0;font-size:clamp(58px,6vw,84px)}.detail-price{font-size:22px;margin-bottom:20px}.dial-title{margin-top:26px}.swatches{display:flex;gap:12px;margin:15px 0 28px}.swatches button{height:34px;width:34px;border:2px solid #f5f1e8;outline:1px solid #b4a89a;border-radius:50%;cursor:pointer}.swatches button.selected{outline:2px solid #8b6944}.detail-grid .button{width:100%;justify-content:space-between}dl{margin-top:30px}dl div{display:flex;justify-content:space-between;border-bottom:1px solid #d6cec0;padding:14px 0;font-size:14px}dt{color:#776f63}dd{margin:0;font-weight:500}@media(max-width:700px){.detail-grid{grid-template-columns:1fr}.detail-visual{min-height:400px}.detail-visual app-watch-face{width:220px}}
`]})
export class DetailsComponent {
 private readonly service=inject(WatchService);
 readonly watch$=inject(ActivatedRoute).paramMap.pipe(switchMap(p=>this.service.getWatch(p.get('id')??'')));
 readonly wishlist=inject(WishlistService);
 readonly selectedDial=signal(''); readonly showPreview=signal(false);
 readonly dials=[{name:'Ivory',hex:'#e8d8b6'},{name:'Ocean blue',hex:'#143b50'},{name:'Onyx',hex:'#171b19'}];
}
