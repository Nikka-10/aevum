import { Component, Input } from '@angular/core';
import { WatchDialComponent } from './watch-dial';

@Component({
  imports: [WatchDialComponent],
  selector:'app-watch-face',
  template:`
  <div class="watch" [style.--dial]="dial" [style.--metal]="metal" [style.--strap]="strap" [class.live]="live">
    <div class="strap top"></div><div class="strap bottom"></div>
    <div class="lug top-lug"></div><div class="lug bottom-lug"></div>
    <div class="crown"></div>
    <div class="case">
      <div class="bezel"><app-watch-dial [live]="live" /></div>
    </div>
  </div>`,
  styles:[`
  :host{display:block;width:100%;aspect-ratio: .73;position:relative;container-type:inline-size}
  .watch{width:100%;height:100%;position:relative;filter:drop-shadow(13px 20px 22px #0005);--dial:#171b19;--metal:#c0a067;--strap:#202420}
  .strap{position:absolute;left:30%;width:40%;height:45%;border-radius:12% 12% 8% 8%;background:repeating-linear-gradient(12deg,#ffffff08 0 1px,transparent 1px 5px),linear-gradient(90deg,#0007,var(--strap) 17%,var(--strap) 78%,#0008);border:1px solid #ffffff20;box-shadow:inset 0 0 12px #0007}
  .strap::after{content:'';position:absolute;inset:5% 7%;border-left:1px dashed #c1a87b90;border-right:1px dashed #c1a87b90;border-radius:8%}
  .top{top:0}.bottom{bottom:0}
  .lug{position:absolute;left:25%;width:50%;height:7%;background:linear-gradient(90deg,#51422d,var(--metal) 20%,#342b21 40%,#342b21 60%,var(--metal) 80%,#51422d);border-radius:6%;z-index:1}
  .top-lug{top:15%}.bottom-lug{bottom:15%}
  .crown{position:absolute;z-index:2;top:46.5%;left:90%;height:7%;width:6%;border-radius:25%;background:repeating-linear-gradient(0deg,#0008 0 2px,#fff4 2px 3px),var(--metal);box-shadow:2px 3px 4px #0008}
  .case{position:absolute;z-index:3;left:7%;top:50%;transform:translateY(-50%);width:86%;aspect-ratio:1;border-radius:50%;padding:2.1%;background:conic-gradient(from 45deg,#5e5039,var(--metal),#f4dfb7,#6c5837,var(--metal),#e9d6ae,#5e5039);box-shadow:0 0 0 1px #cbb797,0 10px 15px #0008,inset 0 0 10px #fff8}
  .bezel{width:100%;height:100%;padding:3.5%;border-radius:50%;background:conic-gradient(from 25deg,#2c2b22,var(--metal),#f5e6bd,#4b4535,var(--metal),#292a23);box-shadow:inset 0 0 2px #fff}
  `]
})
export class WatchFaceComponent {
  @Input() dial = '#171b19';
  @Input() metal = '#c0a067';
  @Input() strap = '#202420';
  @Input() live = false;
}
