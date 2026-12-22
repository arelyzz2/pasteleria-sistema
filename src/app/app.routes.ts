import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guard/auth.guard';

const loadCliente = () => import('./page/cliente/cliente').then(m => m.ClienteComponent);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: loadCliente
  },
  { path: 'categorias', loadComponent: loadCliente },
  { path: 'tienda', loadComponent: loadCliente },
  { path: 'nosotros', loadComponent: loadCliente },
  { path: 'historias', loadComponent: loadCliente },
  { path: 'como-pedir', loadComponent: loadCliente },
  {
    path: 'login',
    loadComponent: () => import('./page/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'cliente',
    canActivate: [authGuard],
    loadComponent: loadCliente
  },
  {
    path: 'mis-pedidos',
    canActivate: [authGuard],
    loadComponent: () => import('./page/mis-pedidos/mis-pedidos').then(m => m.MisPedidosComponent)
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./page/perfil/perfil').then(m => m.PerfilComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./page/admin/admin').then(m => m.AdminComponent)
  },
  { path: '**', redirectTo: 'login' }
];
