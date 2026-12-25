import { Component, Input, OnDestroy, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-watch-dial',
  styleUrl: './watch-dial.scss',
  template: `
    <div class="finish"></div>
    <div class="track"></div>
    @for (index of indices; track index) {
      <div class="marker" [class.double]="index === 0" [class.quarter]="index % 3 === 0"
           [style.rotate]="index * 30 + 'deg'">
        <span>{{ index === 0 ? '60' : index === 1 ? '05' : index * 5 }}</span>
        <i></i>
      </div>
    }
    <div class="brand">AEVUM<small>MECHANICAL</small></div>
    <div class="date">{{ day() }}</div>
    <div class="calibre">AUTOMATIC<small>72 HOURS</small></div>
    <div class="hour hand" [style.rotate]="hour() + 'deg'"></div>
    <div class="minute hand" [style.rotate]="minute() + 'deg'"></div>
    <div class="second hand" [style.rotate]="second() + 'deg'"></div>
    <div class="pin"></div>
    <div class="crystal"></div>
  `,
})
export class WatchDialComponent implements OnInit, OnDestroy {
  @Input() live = false;
  readonly indices = Array.from({ length: 12 }, (_, i) => i);
  readonly hour = signal(305);
  readonly minute = signal(60);
  readonly second = signal(180);
  readonly day = signal(25);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    if (this.live) {
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    }
  }

  private tick() {
    const now = new Date();
    this.hour.set(now.getHours() * 30 + now.getMinutes() / 2);
    this.minute.set(now.getMinutes() * 6 + now.getSeconds() / 10);
    this.second.set(now.getSeconds() * 6);
    this.day.set(now.getDate());
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
