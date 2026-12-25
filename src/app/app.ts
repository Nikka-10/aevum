import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { WishlistService } from './core/wishlist.service';
@Component({selector:'app-root',imports:[RouterOutlet,RouterLink,RouterLinkActive],templateUrl:'./app.html',styleUrl:'./app.scss'})
export class App {
 readonly wishlist=inject(WishlistService);
 readonly auth=inject(AuthService);
}
