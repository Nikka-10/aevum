import {Component,inject,signal,computed} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {catchError,of,tap} from 'rxjs';
import {apiError} from '../core/api-error';
import {FormsModule} from '@angular/forms';
import {WatchService} from '../core/watch.service';
import {WatchCardComponent} from '../shared/watch-card';
@Component({selector:'app-collection',imports:[FormsModule,WatchCardComponent],template:`
<section class="container page"><span class="eyebrow">AEVUM TIMEPIECES</span><h1>The <em>collection.</em></h1><p class="intro">Expressions of mechanical precision. Find the timepiece that speaks to you.</p>
<div class="filters"><label>Search<input type="search" placeholder="Search timepieces" [ngModel]="search()" (ngModelChange)="search.set($event)"></label><label>Collection<select [ngModel]="series()" (ngModelChange)="series.set($event)"><option value="">All collections</option>@for(value of collections();track value){<option [value]="value">{{value}}</option>}</select></label><label>Sort by<select [ngModel]="sort()" (ngModelChange)="sort.set($event)"><option value="featured">Featured</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option></select></label></div>
@if(error()){<p class="error">{{error()}}</p>}@else if(loading()){<p>Loading timepieces…</p>}@else{<p class="result">{{filtered().length}} timepieces</p><div class="cards">@for(watch of filtered();track watch.id){<app-watch-card [watch]="watch"/>}@empty{<p>No timepieces match your search.</p>}</div>}</section>`,styles:[`.filters{display:flex;gap:16px;flex-wrap:wrap;margin:36px 0 18px;border-top:1px solid #d9d1c4;border-bottom:1px solid #d9d1c4;padding:20px 0}.filters label{flex:1;min-width:170px}.result{font-size:13px;color:#726c61;margin-bottom:20px}`]})
export class CollectionComponent {
 readonly error=signal('');readonly loading=signal(true);
 readonly watches=toSignal(inject(WatchService).getWatches().pipe(tap(()=>this.loading.set(false)),catchError(e=>{this.error.set(apiError(e));this.loading.set(false);return of([])})),{initialValue:[]});
 readonly collections=computed(()=>Array.from(new Set(this.watches().map(w=>w.series))));
 readonly search=signal(''); readonly series=signal('');readonly sort=signal('featured');
 readonly filtered=computed(()=>{const q=this.search().toLowerCase().trim();const output=this.watches().filter(w=>(!this.series()||w.series===this.series())&&[w.name,w.series,w.caseMaterial].join(' ').toLowerCase().includes(q));return this.sort()==='asc'?output.sort((a,b)=>a.price-b.price):this.sort()==='desc'?output.sort((a,b)=>b.price-a.price):output;});
}
