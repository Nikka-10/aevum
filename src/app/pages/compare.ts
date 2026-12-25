import { Component,inject,signal,computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink,ActivatedRoute } from '@angular/router';
import { WatchService } from '../core/watch.service';
import { Watch } from '../core/watch';
import { apiError } from '../core/api-error';
@Component({selector:'app-compare',imports:[CurrencyPipe,FormsModule,RouterLink],template:`
<section class="container page"><span class="eyebrow">Find your timepiece</span><h1>Compare <em>watches.</em></h1><p class="intro">See prices, dimensions and movement specifications side by side.</p>
@if(error()){<p class="error">{{error()}}</p>}@else if(loading()){<p>Loading timepieces…</p>}@else if(watches().length<2){<p>At least two watches are needed for comparison.</p>}@else{
<div class="compare-select"><label>First timepiece<select [ngModel]="first()" (ngModelChange)="first.set($event)">@for(w of watches();track w.id){<option [value]="w.id" [disabled]="w.id===second()">{{w.name}}</option>}</select></label><label>Second timepiece<select [ngModel]="second()" (ngModelChange)="second.set($event)">@for(w of watches();track w.id){<option [value]="w.id" [disabled]="w.id===first()">{{w.name}}</option>}</select></label></div>
@if(left();as a){@if(right();as b){<div class="compare-table"><table><thead><tr><th>Specification</th>@for(w of [a,b];track w.id){<th><a [routerLink]="['/collection',w.id]"><div class="compare-photo" [style.background-position]="w.photoPosition+' center'"></div><h3>{{w.name}}</h3></a></th>}</tr></thead><tbody>
<tr><th>Price</th><td>{{a.price|currency:'EUR':'symbol':'1.0-0'}}</td><td>{{b.price|currency:'EUR':'symbol':'1.0-0'}}</td></tr>
<tr><th>Collection</th><td>{{a.series}}</td><td>{{b.series}}</td></tr><tr><th>Movement</th><td>{{a.movement}}</td><td>{{b.movement}}</td></tr><tr><th>Case</th><td>{{a.caseMaterial}}</td><td>{{b.caseMaterial}}</td></tr><tr><th>Diameter</th><td>{{a.diameter}} mm</td><td>{{b.diameter}} mm</td></tr><tr><th>Power reserve</th><td>{{a.reserve}} hrs</td><td>{{b.reserve}} hrs</td></tr><tr><th>Water resistance</th><td>{{a.water}} m</td><td>{{b.water}} m</td></tr></tbody></table></div>}}
}</section>`,styles:[`.compare-select{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:35px 0}.compare-table{overflow-x:auto}.compare-table table{width:100%;border-collapse:collapse;table-layout:fixed;min-width:460px}.compare-table th,.compare-table td{padding:15px 10px;border-bottom:1px solid #d8cfbf;text-align:left;overflow-wrap:anywhere;font-size:14px}.compare-table thead th:first-child{width:23%;vertical-align:bottom}.compare-table h3{font-size:clamp(24px,4vw,42px);margin:14px 0}.compare-photo{aspect-ratio:1;background-image:url(/images/watch-collection.png);background-size:300% 100%;background-repeat:no-repeat}`]})
export class CompareComponent{
 private service=inject(WatchService);private route=inject(ActivatedRoute);readonly watches=signal<Watch[]>([]);readonly error=signal('');readonly loading=signal(true);readonly first=signal('');readonly second=signal('');readonly left=computed(()=>this.watches().find(w=>w.id===this.first()));readonly right=computed(()=>this.watches().find(w=>w.id===this.second()));
 constructor(){this.service.getWatches().subscribe({next:w=>{this.watches.set(w);const selected=w.find(x=>x.id===this.route.snapshot.queryParamMap.get('first'))??w[0];this.first.set(selected?.id??'');this.second.set(w.find(x=>x.id!==selected?.id)?.id??'');this.loading.set(false)},error:e=>{this.error.set(apiError(e));this.loading.set(false)}});}
}
