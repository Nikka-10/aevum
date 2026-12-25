import { Component, Input } from '@angular/core';
import { WatchDialComponent } from './watch-dial';

@Component({
  selector: 'app-watch-face',
  imports: [WatchDialComponent],
  styleUrl: './watch-face.scss',
  template: `
    <div class="watch" [style.--dial]="dial" [style.--metal]="metal" [style.--strap]="strap">
      <div class="strap top"></div>
      <div class="strap bottom"></div>
      <div class="lug top"></div>
      <div class="lug bottom"></div>
      <div class="crown"></div>
      <div class="case">
        <div class="bezel">
          <app-watch-dial [live]="live" />
        </div>
      </div>
    </div>
  `,
})
export class WatchFaceComponent {
  @Input() dial = '#171b19';
  @Input() metal = '#c0a067';
  @Input() strap = '#202420';
  @Input() live = false;
}
