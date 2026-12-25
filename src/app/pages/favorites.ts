import {Component,inject,computed,signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import { catchError,of,tap } from 'rxjs';
import { apiError } from '../core/api-error';
import {RouterLink} from '@angular/router';
import {WatchService} from '../core/watch.service';
import {WishlistService} from '../core/wishlist.service';
import {WatchCardComponent} from '../shared/watch-card';
@Component({selector:'app-favorites',imports:[WatchCardComponent,RouterLink],template:`<section class="container page"><span class="eyebrow">YOUR COLLECTION</span><h1>Saved <em>timepieces.</em></h1><p class="intro">Keep the watches you love in one place.</p>@if(error()){<p class="error">{{error()}}</p>}@else if(loading()){<p>Loading favorites…</p>}@else{<div class="cards favorites">@for(watch of saved();track watch.id){<app-watch-card [watch]="watch"/>}@empty{<div class="empty"><h2>Nothing saved yet.</h2><p>Discover our collection and save your favorites.</p><a class="button dark-button" routerLink="/collection">Explore collection ↗</a></div>}</div>}</section>`,styles:[`.favorites{margin-top:45px}.empty{grid-column:1/-1;background:#ebe5d9;text-align:center;padding:50px 20px}.empty p{margin:20px 0;color:#716b61}`]})
export class FavoritesComponent {private readonly wishlist=inject(WishlistService);readonly error=signal('');readonly loading=signal(true);private readonly watches=toSignal(inject(WatchService).getWatches().pipe(tap(()=>this.loading.set(false)),catchError(e=>{this.error.set(apiError(e));this.loading.set(false);return of([])})),{initialValue:[]});readonly saved=computed(()=>this.watches().filter(w=>this.wishlist.has(w.id)));}
