import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WatchFaceComponent } from '../shared/watch-face';

function ease(start: number, end: number, progress: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

@Component({
  selector: 'app-watch-hero',
  imports: [RouterLink, WatchFaceComponent],
  templateUrl: './watch-hero.html',
  styleUrl: './watch-hero.scss',
})
export class WatchHeroComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly model = viewChild.required('model', { read: ElementRef<HTMLElement> });
  private readonly zone = inject(NgZone);
  private readonly observer = new ResizeObserver(() => this.measure());
  private frame = 0;
  private travel = 0;
  private zoom = 1;
  private profileScale = 1;
  private previous = -1;

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.observer.observe(this.host);
      this.observer.observe(this.model().nativeElement);
      this.measure();
      window.addEventListener('scroll', this.schedule, { passive: true });
    });
  }

  ngOnDestroy() {
    this.observer.disconnect();
    window.removeEventListener('scroll', this.schedule);
    cancelAnimationFrame(this.frame);
  }

  explore() {
    const top = this.host.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + this.travel * .51, behavior: 'smooth' });
  }

  private measure() {
    const stage = this.stage().nativeElement;
    const header = this.host.getBoundingClientRect().top + window.scrollY;
    stage.style.setProperty('--header', header + 'px');
    this.travel = this.host.offsetHeight - stage.offsetHeight;
    const diameter = this.model().nativeElement.offsetWidth * .86;
    // Leave space for both straps and the tilt at the closest point.
    const peakDiameter = Math.min(stage.offsetHeight * .538, stage.offsetWidth * .554);
    this.zoom = Math.max(1, peakDiameter / diameter);
    this.profileScale = Math.min(this.zoom * .85, stage.offsetHeight * .41 / diameter);
    this.previous = -1;
    this.schedule();
  }

  private readonly schedule = () => {
    if (!this.frame) this.frame = requestAnimationFrame(() => this.render());
  };

  private render() {
    this.frame = 0;
    const top = this.host.getBoundingClientRect().top;
    const progress = this.travel > 0 ? Math.min(1, Math.max(0, -top / this.travel)) : 0;
    if (progress === this.previous) return;
    this.previous = progress;

    const center = ease(0, .26, progress);
    const push = ease(.15, .49, progress);
    const pull = ease(.56, .92, progress);
    const close = push - pull;
    const wind = ease(.03, .93, progress);
    const light = ease(0, .33, progress) - ease(.34, .62, progress);
    const style = this.stage().nativeElement.style;
    style.setProperty('--show-intro', progress < .16 ? 'visible' : 'hidden');
    style.setProperty('--show-finish', progress > .83 ? 'visible' : 'hidden');
    style.setProperty('--intro', String(1 - ease(0, .16, progress)));
    style.setProperty('--center', String(center));
    style.setProperty('--glow', String(light + .38 * pull));
    style.setProperty('--finish', String(ease(.83, .96, progress)));
    style.setProperty('--scale', String(1 + (this.zoom - 1) * close + (this.profileScale - 1) * pull));
    style.setProperty('--rise', (-3 * pull) + 'svh');
    style.setProperty('--pitch', (9 * close - 7 * pull) + 'deg');
    style.setProperty('--yaw', (-13 * close - 29 * pull) + 'deg');
    style.setProperty('--roll', (-9 * push + 21 * pull) + 'deg');
    style.setProperty('--rim', (0.4 + 1.2 * close + 3 * pull) + 'cqw');
    style.setProperty('--light', (4 + 115 * wind) + 'deg');
    style.setProperty('--reflection', (-35 + 70 * ease(.03, .48, progress) - 57 * pull) + '%');
    style.setProperty('--hour-turn', wind * 360 + 'deg');
    style.setProperty('--minute-turn', wind * 1080 + 'deg');
    style.setProperty('--second-turn', wind * 2160 + 'deg');
  }
}
