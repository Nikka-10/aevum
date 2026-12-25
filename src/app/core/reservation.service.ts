import { Injectable,inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export type ReservationStatus='pending'|'approved'|'rejected'|'cancelled'|'completed';
export interface Reservation{id:number;userId:number;watchId:string;watchName:string;price:number;dial:string;note:string;status:ReservationStatus;createdAt:string;customerName:string;customerEmail:string}
@Injectable({providedIn:'root'})
export class ReservationService {
 private http=inject(HttpClient);
 list(){return this.http.get<Reservation[]>('/api/reservations');}
 create(watchId:string,dial:string,note:string){return this.http.post<Reservation>('/api/reservations',{watchId,dial,note});}
 cancel(id:number){return this.http.patch<Reservation>('/api/reservations/'+id+'/cancel',{});}
 adminList(){return this.http.get<Reservation[]>('/api/admin/reservations');}
 updateStatus(id:number,status:ReservationStatus){return this.http.patch<Reservation>('/api/admin/reservations/'+id,{status});}
}
