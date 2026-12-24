import { Component, Input, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Watch } from '../core/watch';
import { WishlistService } from '../core/wishlist.service';
@Component({selector:'app-watch-card',imports:[CurrencyPipe,RouterLink],template:`
<article class="watch-card">
 <div class="product-visual">
   <a [routerLink]="['/collection',watch.id]" [attr.aria-label]="'View '+watch.name" class="visual-link">
      <div class="product-photo" [style.background-position]="watch.photoPosition+' center'" role="img" [attr.aria-label]="watch.name+' luxury watch'"></div>
   </a>
   <button class="favorite" (click)="wishlist.toggle(watch.id)" [attr.aria-pressed]="wishlist.has(watch.id)" [attr.aria-label]="'Toggle favorite for '+watch.name">{{wishlist.has(watch.id)?'♥':'♡'}}</button>
 </div>
 <div class="product-info"><div><span class="eyebrow">{{watch.series}}</span><a [routerLink]="['/collection',watch.id]"><h3>{{watch.name}}</h3></a><p>{{watch.movement}} · {{watch.diameter}} mm</p></div><span class="price">{{watch.price|currency:'EUR':'symbol':'1.0-0'}}</span></div>
</article>`,styles:[`
.product-visual{position:relative;background:radial-gradient(ellipse at 48% 38%,#f8f4e9,#e5ded0);aspect-ratio:1;overflow:hidden}
.visual-link{display:block;height:100%;overflow:hidden}.product-photo{height:100%;width:100%;background-image:url(/images/watch-collection.png);background-size:300% 100%;background-repeat:no-repeat;transition:transform .6s ease}.visual-link:hover .product-photo{transform:scale(1.045)}
.favorite{position:absolute;right:12px;top:12px;width:38px;height:38px;border:1px solid #cfc6b8;background:#f7f2e8;color:#302c26;font-size:24px;border-radius:50%;cursor:pointer;display:grid;place-items:center}
.product-info{display:flex;justify-content:space-between;gap:10px;padding:20px 0}.product-info h3{font-size:32px;margin:6px 0 4px}.product-info p{font-size:13px;color:#716b61;margin:0}.price{padding-top:25px;font-size:14px;white-space:nowrap}
`]})
export class WatchCardComponent {
 @Input({required:true}) watch!:Watch; readonly wishlist=inject(WishlistService);
}
