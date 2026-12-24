import { Injectable, signal } from '@angular/core';
@Injectable({providedIn:'root'})
export class WishlistService {
  private readonly ids = signal<string[]>(this.read());
  readonly items = this.ids.asReadonly();
  private read(): string[] {
    try { const value = JSON.parse(localStorage.getItem('aevum.wishlist') ?? '[]'); return Array.isArray(value) ? value.filter(x=>typeof x==='string') : []; }
    catch { return []; }
  }
  has(id:string):boolean { return this.ids().includes(id); }
  toggle(id:string):void {
    this.ids.update(list=>list.includes(id)?list.filter(x=>x!==id):[...list,id]);
    try { localStorage.setItem('aevum.wishlist', JSON.stringify(this.ids())); } catch {}
  }
}
