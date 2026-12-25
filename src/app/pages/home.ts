import { Component, inject, signal } from '@angular/core';
import { catchError,of } from 'rxjs';
import { apiError } from '../core/api-error';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WatchService } from '../core/watch.service';
import { WatchFaceComponent } from '../shared/watch-face';
import { WatchCardComponent } from '../shared/watch-card';
import { WatchHeroComponent } from './watch-hero';
@Component({selector:'app-home',imports:[WatchHeroComponent,WatchFaceComponent,WatchCardComponent,AsyncPipe,RouterLink],template:`
<app-watch-hero />
<section class="collection container" id="featured">
  <div class="section-heading"><div><span class="eyebrow">THE COLLECTION</span><h2>Made to <em>endure.</em></h2></div><a class="text-link" routerLink="/collection">View all timepieces ↗</a></div>
  @if(error()){<p class="error">{{error()}}</p>}@else{<div class="cards">@for(watch of watches$|async;track watch.id){<app-watch-card [watch]="watch"/>}</div>}
</section>
<section class="atelier"><div class="container atelier-grid"><div class="atelier-art"><app-watch-face dial="#e8d8b6" metal="#b37a56" strap="#694332"/></div><div class="atelier-copy"><span class="eyebrow gold">THE ATELIER</span><h2>Every detail<br><em>has a purpose.</em></h2><p>From sunray dials to carefully finished cases, AEVUM is a study in the balance of form and function.</p><a class="button outline-button" routerLink="/atelier">Discover our approach ↗</a></div></div></section>`,styles:[`
.collection{padding-top:90px;padding-bottom:80px}.atelier{background:#1d241e;color:#f4efe5}.atelier-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:380px}.atelier-art{display:grid;place-items:center;min-height:380px;background:radial-gradient(#61514255,transparent 65%);overflow:hidden}.atelier-art app-watch-face{width:200px;transform:rotate(-25deg) scale(1.15)}.atelier-copy{padding:50px 0 50px 40px}.atelier-copy p{max-width:390px;line-height:1.8;color:#c0c2b8;margin:20px 0 30px}.atelier-copy h2{color:#f4efe5}.atelier-copy em{color:#d1b27c}
@media(max-width:600px){.collection{padding-top:56px;padding-bottom:45px}.atelier-grid{grid-template-columns:1fr}.atelier-copy{padding:0 0 45px}.atelier-art{min-height:280px}.atelier-art app-watch-face{width:150px}}
`]})
export class HomeComponent {
 readonly error=signal(''); readonly watches$=inject(WatchService).getWatches().pipe(catchError(e=>{this.error.set(apiError(e));return of([])}));
}
