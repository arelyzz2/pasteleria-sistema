export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'ADMIN' | 'CLIENTE';
}

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  imagenUrl?: string;
}

export interface LoginRequest {
  correo: string;
  password: string;
}
