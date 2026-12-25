import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
export const authInterceptor:HttpInterceptorFn=(request,next)=>{
 const auth=inject(AuthService);
 const token=auth.token();
 if(!request.url.startsWith('/api/'))return next(request);
 return next(token?request.clone({setHeaders:{Authorization:'Bearer '+token}}):request).pipe(catchError(error=>{
  if(error.status===401&&token&&!request.url.includes('/auth/login')&&!request.url.includes('/auth/register'))auth.clear();
  return throwError(()=>error);
 }));
};
