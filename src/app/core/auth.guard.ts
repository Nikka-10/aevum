import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
export const authGuard:CanActivateFn=(_,state)=>{
 const auth=inject(AuthService),router=inject(Router);
 const login=router.createUrlTree(['/login'],{queryParams:{returnUrl:state.url}});
 return auth.token()?auth.me().pipe(map(()=>true),catchError(()=>of(login))):login;
};
export const adminGuard:CanActivateFn=(_,state)=>{
 const auth=inject(AuthService),router=inject(Router);
 const login=router.createUrlTree(['/login'],{queryParams:{returnUrl:state.url}});
 return auth.token()?auth.me().pipe(map(u=>u.role==='admin'?true:router.createUrlTree(['/account'])),catchError(()=>of(login))):login;
};
