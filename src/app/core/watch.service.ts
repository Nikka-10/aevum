import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Watch, WATCHES } from './watch';
@Injectable({providedIn:'root'})
export class WatchService {
  getWatches(): Observable<Watch[]> { return of(WATCHES); }
  getWatch(id: string): Observable<Watch | undefined> { return of(WATCHES.find(w=>w.id===id)); }
}
