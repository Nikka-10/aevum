import { Component, inject, signal, HostListener } from '@angular/core';
import { catchError,of,tap } from 'rxjs';
import { apiError } from '../core/api-error';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WatchService } from '../core/watch.service';
import { WatchFaceComponent } from '../shared/watch-face';
import { WatchCardComponent } from '../shared/watch-card';
@Component({selector:'app-home',imports:[WatchFaceComponent,WatchCardComponent,AsyncPipe,RouterLink],template:`
<section class="hero">
  <div class="hero-grid container">
    <div class="hero-copy">
      <span class="eyebrow gold">AEVUM · MECHANICAL TIMEPIECES</span>
      <h1>Time,<br><em>refined.</em></h1>
      <p>Mechanical precision. Enduring character. Discover the art of keeping time.</p>
      <a class="button gold-button" routerLink="/collection">Explore collection <span>↗</span></a>
    </div>
    <div class="hero-art" [style.transform]="'translateY('+scrollOffset()+'px)'">
      <div class="orb"></div><span class="hero-number">N° 03</span><app-watch-face [live]="true"/><span class="watch-caption">NOCTURNE <span> / </span> 41 MM</span>
    </div>
    <div class="hero-spec"><div><span>Movement</span><strong>Automatic</strong></div><div><span>Power reserve</span><strong>72 hours</strong></div><div><span>Case</span><strong>41 mm</strong></div><a routerLink="/collection/nocturne">Discover Nocturne ↗</a></div>
  </div>
  <div class="container hero-bottom"><span>DESIGNED FOR THE MOMENTS THAT MATTER.</span><a href="#featured" class="scroll">SCROLL TO EXPLORE ↓</a></div>
</section>
<section class="collection container" id="featured">
  <div class="section-heading"><div><span class="eyebrow">THE COLLECTION</span><h2>Made to <em>endure.</em></h2></div><a class="text-link" routerLink="/collection">View all timepieces ↗</a></div>
  @if(error()){<p class="error">{{error()}}</p>}@else{<div class="cards">@for(watch of watches$|async;track watch.id){<app-watch-card [watch]="watch"/>}</div>}
</section>
<section class="atelier"><div class="container atelier-grid"><div class="atelier-art"><app-watch-face dial="#e8d8b6" metal="#b37a56" strap="#694332"/></div><div class="atelier-copy"><span class="eyebrow gold">THE ATELIER</span><h2>Every detail<br><em>has a purpose.</em></h2><p>From sunray dials to carefully finished cases, AEVUM is a study in the balance of form and function.</p><a class="button outline-button" routerLink="/atelier">Discover our approach ↗</a></div></div></section>`,styles:[`
.hero{background:radial-gradient(ellipse at 58% 49%,#2f2e23 0,#171a16 34%,#111310 71%);color:#f4efe5;position:relative;overflow:hidden;min-height:650px}
.hero-grid{display:grid;grid-template-columns:1fr 1.05fr .38fr;align-items:center;min-height:650px;gap:24px;padding-top:44px;padding-bottom:40px}
.hero-copy{position:relative;z-index:2}.hero-copy h1{font-size:clamp(76px,8vw,124px);line-height:.86;margin:27px 0 25px;letter-spacing:-.065em}.hero-copy em{color:#d1b27c;font-weight:400}.hero-copy p{max-width:282px;color:#c3c1b7;line-height:1.85;font-size:15px;margin-bottom:32px}
.hero-art{position:relative;display:grid;place-items:center;isolation:isolate;padding:24px 0 40px;will-change:transform}.hero-art app-watch-face{width:min(90%,360px);animation:arrive 1.5s ease-out both}.orb{position:absolute;width:105%;aspect-ratio:1;border-radius:50%;border:1px solid #a68c5a30;z-index:-1;box-shadow:0 0 80px #987a3522,inset 0 0 80px #987a3519}.orb:before,.orb:after{content:'';position:absolute;inset:8%;border:1px solid #d8b36c15;border-radius:50%}.orb:after{inset:-9%}.hero-number{position:absolute;left:0;top:0;color:#a9956c;font-size:11px;letter-spacing:.2em}.watch-caption{position:absolute;bottom:0;font-size:10px;letter-spacing:.22em;color:#c4b290}.watch-caption span{color:#888}
.hero-spec{display:flex;flex-direction:column;gap:22px;padding-left:14px;border-left:1px solid #b89a642f}.hero-spec div{display:grid;gap:6px}.hero-spec span{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#b2a58b}.hero-spec strong{font:21px Georgia;color:#e7dfd0}.hero-spec a{color:#d4b87e;font-size:11px;margin-top:8px}
.hero-bottom{display:flex;justify-content:space-between;border-top:1px solid #a992633b;padding-top:15px;padding-bottom:18px;font-size:10px;letter-spacing:.16em;color:#aaa699}.scroll{color:#d1b27c}
.collection{padding-top:90px;padding-bottom:80px}.atelier{background:#1d241e;color:#f4efe5}.atelier-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:380px}.atelier-art{display:grid;place-items:center;min-height:380px;background:radial-gradient(#61514255,transparent 65%);overflow:hidden}.atelier-art app-watch-face{width:200px;transform:rotate(-25deg) scale(1.15)}.atelier-copy{padding:50px 0 50px 40px}.atelier-copy p{max-width:390px;line-height:1.8;color:#c0c2b8;margin:20px 0 30px}.atelier-copy h2{color:#f4efe5}.atelier-copy em{color:#d1b27c}
@keyframes arrive{from{opacity:0;transform:translateY(24px) scale(.92)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(max-width:900px){.hero-grid{grid-template-columns:1fr 1fr;min-height:580px}.hero-spec{display:none}.hero-art app-watch-face{width:95%}.hero-copy h1{font-size:clamp(62px,10vw,93px)}}
@media(max-width:600px){.hero-grid{grid-template-columns:1fr;gap:24px;padding-top:56px;padding-bottom:38px}.hero-copy h1{font-size:76px}.hero-art{max-width:330px;margin:auto;width:83%}.hero-art app-watch-face{width:78%}.hero-art{transform:none!important}.hero-bottom{gap:20px;line-height:1.5}.collection{padding-top:56px;padding-bottom:45px}.atelier-grid{grid-template-columns:1fr}.atelier-copy{padding:0 0 45px}.atelier-art{min-height:280px}.atelier-art app-watch-face{width:150px}}
`]})
export class HomeComponent {
 readonly error=signal(''); readonly watches$=inject(WatchService).getWatches().pipe(catchError(e=>{this.error.set(apiError(e));return of([])})); readonly scrollOffset=signal(0);
 @HostListener('window:scroll') onScroll(){this.scrollOffset.set(Math.min(window.scrollY*.055,36));}
}
