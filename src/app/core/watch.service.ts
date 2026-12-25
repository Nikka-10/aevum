import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Watch } from './watch';
@Injectable({providedIn:'root'})
export class WatchService {
 private http=inject(HttpClient);
 getWatches():Observable<Watch[]>{return this.http.get<Watch[]>('/api/watches');}
 getWatch(id:string):Observable<Watch>{return this.http.get<Watch>('/api/watches/'+encodeURIComponent(id));}
 create(watch:Omit<Watch,'id'>){return this.http.post<Watch>('/api/watches',watch);}
 update(id:string,watch:Omit<Watch,'id'>){return this.http.patch<Watch>('/api/watches/'+encodeURIComponent(id),watch);}
 remove(id:string){return this.http.delete<void>('/api/watches/'+encodeURIComponent(id));}
}
