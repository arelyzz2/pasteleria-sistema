export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'ADMIN' | 'CLIENTE';
  token?: string;
  fotoPerfil?: string | null;
}

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  imagenUrl?: string;
}

export interface Pedido {
  id: number;
  clienteNombre: string;
  clienteCorreo: string;
  detalle: string;
  total: number;
  estado: 'RECIBIDO' | 'YAPE_POR_VERIFICAR' | 'EN_PREPARACION' | 'LISTO' | 'ENTREGADO' | 'CANCELADO';
  creadoEn: string;
}

export interface PedidoRequest {
  clienteNombre: string;
  clienteCorreo: string;
  detalle: string;
  total: number;
}

export interface ConfiguracionYape {
  numero: string;
  qrDataUrl: string;
}

export interface PagoManual {
  id: number;
  pedidoId: number;
  clienteNombre: string;
  clienteCorreo: string;
  monto: number;
  codigoOperacion: string;
  fechaHora: string;
  detallePedido: string;
  estado?: string;
}

export const CONFIGURACION_YAPE_STORAGE_KEY = 'dulce-yape-config';

export interface MensajeChat {
  id: number;
  clienteNombre: string;
  clienteCorreo: string;
  texto: string;
  colorPreferido?: string;
  remitente: 'CLIENTE' | 'ADMIN';
  creadoEn: string;
}

export interface MensajeChatRequest {
  clienteNombre: string;
  clienteCorreo: string;
  texto: string;
  colorPreferido?: string;
  remitente: 'CLIENTE' | 'ADMIN';
}

export interface LoginRequest {
  correo: string;
  password: string;
}
