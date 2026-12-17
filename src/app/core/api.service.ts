import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, Producto, Usuario } from './models';

export const API_HOST = 'http://localhost:8081';
const API = `${API_HOST}/api`;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  login(body: LoginRequest) {
    return this.http.post<Usuario>(`${API}/login`, body);
  }

  productos() {
    return this.http.get<Producto[]>(`${API}/productos`);
  }

  crearProducto(p: Producto) {
    return this.http.post<Producto>(`${API}/productos`, p);
  }
}
