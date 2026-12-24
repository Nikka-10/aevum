import { Routes } from '@angular/router';
export const routes:Routes=[
 {path:'',loadComponent:()=>import('./pages/home').then(m=>m.HomeComponent),title:'AEVUM — Time, refined.'},
 {path:'collection',loadComponent:()=>import('./pages/collection').then(m=>m.CollectionComponent),title:'Collection — AEVUM'},
 {path:'collection/:id',loadComponent:()=>import('./pages/details').then(m=>m.DetailsComponent),title:'Timepiece — AEVUM'},
 {path:'atelier',loadComponent:()=>import('./pages/atelier').then(m=>m.AtelierComponent),title:'Atelier — AEVUM'},
 {path:'favorites',loadComponent:()=>import('./pages/favorites').then(m=>m.FavoritesComponent),title:'Favorites — AEVUM'},
 {path:'**',redirectTo:''}
];
