import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
export interface User {id:number;name:string;email:string;role:'customer'|'admin'}
interface Session {user:User;token:string;expiresAt:number}
@Injectable({providedIn:'root'})
export class AuthService {
 private http=inject(HttpClient);
 private session=signal<Session|null>(this.read());
 readonly user=()=>this.session()?.user??null;
 private read():Session|null {try{const v=JSON.parse(sessionStorage.getItem('aevum.session')??'null');return v?.token&&v.expiresAt>Date.now()?v:null;}catch{return null;}}
 private save(value:Session|null){this.session.set(value);try{if(value)sessionStorage.setItem('aevum.session',JSON.stringify(value));else sessionStorage.removeItem('aevum.session');}catch{}}
 token(){const s=this.session();return s&&s.expiresAt>Date.now()?s.token:null;}
 login(email:string,password:string){return this.http.post<Session>('/api/auth/login',{email,password}).pipe(tap(s=>this.save(s)));}
 register(name:string,email:string,password:string){return this.http.post<Session>('/api/auth/register',{name,email,password}).pipe(tap(s=>this.save(s)));}
 logout(){return this.http.post<void>('/api/auth/logout',{}).pipe(tap(()=>this.clear()));}
 clear(){this.save(null);}
 me(){return this.http.get<User>('/api/auth/me').pipe(tap(user=>{const s=this.session();if(s)this.save({...s,user});}));}
}
