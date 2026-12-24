import { Component, Input, OnDestroy, OnInit, signal } from '@angular/core';
@Component({
  selector:'app-watch-face',
  template:`
  <div class="watch" [style.--dial]="dial" [style.--metal]="metal" [style.--strap]="strap" [class.live]="live">
    <div class="strap top"></div><div class="strap bottom"></div>
    <div class="lug top-lug"></div><div class="lug bottom-lug"></div>
    <div class="crown"></div>
    <div class="case">
      <div class="bezel"><div class="dial">
        <div class="center-glow"></div>
        @for (i of indices; track i) {<span class="index" [class.quarter]="i%3===0" [style.transform]="'rotate('+i*30+'deg)'"><i></i></span>}
        <div class="watch-brand">AEVUM<small>MECHANICAL</small></div>
        <div class="date">{{day()}}</div>
        <div class="subtext">AUTOMATIC<br><span>72 HOURS</span></div>
        <div class="hand hour" [style.transform]="'rotate('+hour()+'deg)'"></div>
        <div class="hand minute" [style.transform]="'rotate('+minute()+'deg)'"></div>
        <div class="hand second" [style.transform]="'rotate('+second()+'deg)'"></div>
        <div class="pin"></div>
        <div class="glass"></div>
      </div></div>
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
  .dial{position:relative;width:100%;height:100%;overflow:hidden;border-radius:50%;background:repeating-conic-gradient(from 20deg,#fff0 0deg,#ffffff09 .4deg,#fff0 .85deg),radial-gradient(circle at 44% 38%,#ffffff29,transparent 65%),var(--dial);box-shadow:inset 0 0 24px #0008;border:1px solid #111}
  .center-glow{position:absolute;inset:4%;border-radius:50%;border:1px solid #ffffff25;background:repeating-conic-gradient(from 0deg,#ffffff55 0 .65deg,transparent .65deg 6deg);mask:radial-gradient(transparent 0 91%,black 92%)}
  .index{position:absolute;inset:4%;display:flex;justify-content:center;pointer-events:none}
  .index i{height:8%;width:1.4%;background:linear-gradient(90deg,#4d3c25,var(--metal),#f1dcb0);box-shadow:1px 1px 2px #0008}
  .index.quarter i{height:10%;width:2.2%}
  .watch-brand,.subtext{position:absolute;left:0;right:0;text-align:center;color:#dfc797;text-shadow:0 1px 2px #000a;letter-spacing:.24em;font-size:4.6cqw;top:25%;font-family:Georgia,serif}
  .watch-brand small{display:block;font-size:1.6cqw;letter-spacing:.3em;margin-top:2%}.subtext{top:66%;font-size:2.1cqw;letter-spacing:.18em}.subtext span{font-size:1.6cqw}
  .date{position:absolute;top:46%;right:13%;font:2.8cqw Georgia;color:#eee1c6;background:#161916;border:1px solid #a28a61;padding:1% 2%;border-radius:2px}
  .hand{position:absolute;bottom:50%;left:50%;transform-origin:50% 100%;z-index:3;background:linear-gradient(90deg,#6a5432,#f4dfaa,var(--metal));width:2%;margin-left:-1%;clip-path:polygon(50% 0,100% 84%,70% 100%,30% 100%,0 84%)}
  .hour{height:30%;width:3%;margin-left:-1.5%}.minute{height:40%}.second{height:43%;width:.6%;margin-left:-.3%;background:#9b4440;clip-path:none}
  .pin{position:absolute;z-index:4;left:50%;top:50%;width:4%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:#e0c48d;box-shadow:0 1px 3px #000}
  .glass{position:absolute;inset:0;border-radius:50%;z-index:5;pointer-events:none;background:linear-gradient(125deg,#fff2,transparent 32%,transparent 67%,#fff1);border:2px solid #fff1}
  `]
})
export class WatchFaceComponent implements OnInit, OnDestroy {
  @Input() dial='#171b19'; @Input() metal='#c0a067'; @Input() strap='#202420'; @Input() live=false;
  indices=Array.from({length:12},(_,i)=>i); hour=signal(305); minute=signal(60); second=signal(180); day=signal(25);
  private timer?:ReturnType<typeof setInterval>;
  ngOnInit(){ if(this.live){this.tick();this.timer=setInterval(()=>this.tick(),1000);} }
  private tick(){const now=new Date();this.hour.set(now.getHours()*30+now.getMinutes()/2);this.minute.set(now.getMinutes()*6+now.getSeconds()/10);this.second.set(now.getSeconds()*6);this.day.set(now.getDate());}
  ngOnDestroy(){if(this.timer)clearInterval(this.timer);}
}
