import { Component, Input } from '@angular/core';
import { Watch } from '../core/watch';
import { WatchFaceComponent } from './watch-face';

@Component({
  selector: 'app-watch-image',
  imports: [WatchFaceComponent],
  host: {
    role: 'img',
    '[attr.aria-label]': 'watch.name + " watch"',
  },
  template: `
    @if (watch.photoPosition === 'custom') {
      <app-watch-face [dial]="watch.dial" [metal]="watch.metal" [strap]="watch.strap" />
    } @else {
      <div [style.background-position]="watch.photoPosition + ' center'"></div>
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      width: 100%;
      aspect-ratio: 1;
      overflow: hidden;
      background: radial-gradient(ellipse at 40% 28%, #fffcf5, #e2dacb);
    }
    div {
      width: 100%;
      height: 100%;
      background: url(/images/watch-collection.png) no-repeat center / 300% 100%;
    }
    app-watch-face { width: 59%; transform: rotate(-12deg); }
  `,
})
export class WatchImageComponent {
  @Input({ required: true }) watch!: Watch;
}
