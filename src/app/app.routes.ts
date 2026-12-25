import { Routes } from '@angular/router';
import { authGuard,adminGuard } from './core/auth.guard';
export const routes:Routes=[
 {path:'',loadComponent:()=>import('./pages/home').then(m=>m.HomeComponent),title:'AEVUM — Time, refined.'},
 {path:'collection',loadComponent:()=>import('./pages/collection').then(m=>m.CollectionComponent),title:'Collection — AEVUM'},
 {path:'collection/:id',loadComponent:()=>import('./pages/details').then(m=>m.DetailsComponent),title:'Timepiece — AEVUM'},
 {path:'atelier',loadComponent:()=>import('./pages/atelier').then(m=>m.AtelierComponent),title:'Atelier — AEVUM'},
 {path:'favorites',loadComponent:()=>import('./pages/favorites').then(m=>m.FavoritesComponent),title:'Favorites — AEVUM'},
 {path:'compare',loadComponent:()=>import('./pages/compare').then(m=>m.CompareComponent),title:'Compare — AEVUM'},
 {path:'login',loadComponent:()=>import('./pages/auth').then(m=>m.AuthComponent),title:'Sign in — AEVUM'},
 {path:'register',loadComponent:()=>import('./pages/auth').then(m=>m.AuthComponent),data:{register:true},title:'Register — AEVUM'},
 {path:'account',canActivate:[authGuard],loadComponent:()=>import('./pages/account').then(m=>m.AccountComponent),title:'Account — AEVUM'},
 {path:'admin',canActivate:[adminGuard],loadComponent:()=>import('./pages/admin').then(m=>m.AdminComponent),title:'Admin — AEVUM'},
 {path:'**',redirectTo:''}
];
