import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Usuario } from './models';

const KEY = 'pasteleria_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _usuario = signal<Usuario | null>(this.leer());

  usuario = this._usuario.asReadonly();
  estaLogueado = computed(() => !!this._usuario());
  estaAutenticado = computed(() => !!this._usuario()?.token);
  esAdmin = computed(() => this._usuario()?.rol === 'ADMIN');

  constructor(private router: Router) {}

  private leer(): Usuario | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }

  guardar(u: Usuario) {
    localStorage.setItem(KEY, JSON.stringify(u));
    this._usuario.set(u);
  }

  logout() {
    localStorage.removeItem(KEY);
    this._usuario.set(null);
    this.router.navigateByUrl('/login');
  }

  redirigirSegunRol(u: Usuario) {
    if (u.rol === 'ADMIN') {
      this.router.navigateByUrl('/admin');
    } else {
      this.router.navigateByUrl('/cliente');
    }
  }
}
