import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { LoginRequest, MensajeChat, MensajeChatRequest, Pedido, PedidoRequest, Producto, Usuario } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  login(body: LoginRequest) {
    return this.http.post<Usuario>(`${this.base}/login`, body);
  }

  productos() {
    return this.http.get<Producto[]>(`${this.base}/productos`);
  }

  crearProducto(p: Producto) {
    return this.http.post<Producto>(`${this.base}/productos`, p);
  }

  actualizarProducto(id: number, p: Producto) {
    return this.http.put<Producto>(`${this.base}/productos/${id}`, p);
  }

  eliminarProducto(id: number) {
    return this.http.delete<void>(`${this.base}/productos/${id}`);
  }

  pedidos() {
    return this.http.get<Pedido[]>(`${this.base}/pedidos`);
  }

  crearPedido(pedido: PedidoRequest) {
    return this.http.post<Pedido>(`${this.base}/pedidos`, pedido);
  }

  actualizarEstadoPedido(id: number, estado: Pedido['estado']) {
    return this.http.patch<Pedido>(`${this.base}/pedidos/${id}/estado`, { estado });
  }

  eliminarPedido(id: number) {
    return this.http.delete<void>(`${this.base}/pedidos/${id}`);
  }

  mensajesChat(correo?: string) {
    const url = correo ? `${this.base}/chat?correo=${encodeURIComponent(correo)}` : `${this.base}/chat`;
    return this.http.get<MensajeChat[]>(url);
  }

  enviarMensajeChat(mensaje: MensajeChatRequest) {
    return this.http.post<MensajeChat>(`${this.base}/chat`, mensaje);
  }
}
