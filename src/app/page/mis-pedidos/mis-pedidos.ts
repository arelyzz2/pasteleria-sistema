import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';
import { Pedido } from '../../api/models';

interface DetallePedido {
  productos: { nombre: string; cantidad: number; precio?: number }[];
  indicaciones: string;
  color: string;
}

@Component({
  selector: 'app-mis-pedidos',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './mis-pedidos.html',
  styleUrl: './mis-pedidos.css'
})
export class MisPedidosComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  pedidos = signal<Pedido[]>([]);
  cargando = signal(true);
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.api.misPedidos().subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar tus pedidos. Vuelve a iniciar sesión o inténtalo nuevamente.');
        this.cargando.set(false);
      }
    });
  }

  detalle(raw: string): DetallePedido {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return { productos: parsed.filter(this.esProducto), indicaciones: '', color: '' };
      }
      if (typeof parsed === 'object' && parsed !== null) {
        const object = parsed as Record<string, unknown>;
        const personalization = typeof object['personalizacion'] === 'object' && object['personalizacion'] !== null
          ? object['personalizacion'] as Record<string, unknown>
          : {};
        return {
          productos: Array.isArray(object['productos']) ? object['productos'].filter(this.esProducto) : [],
          indicaciones: typeof personalization['indicaciones'] === 'string' ? personalization['indicaciones'] : '',
          color: typeof personalization['color'] === 'string' ? personalization['color'] : ''
        };
      }
    } catch {
      return { productos: [{ nombre: raw || 'Detalle no disponible', cantidad: 1 }], indicaciones: '', color: '' };
    }
    return { productos: [], indicaciones: '', color: '' };
  }

  estadoLabel(estado: Pedido['estado']): string {
    return ({
      RECIBIDO: 'Pendiente',
      YAPE_POR_VERIFICAR: 'Yape por verificar',
      EN_PREPARACION: 'En preparación',
      LISTO: 'Listo',
      ENTREGADO: 'Entregado',
      CANCELADO: 'Cancelado'
    })[estado];
  }

  private esProducto(valor: unknown): valor is { nombre: string; cantidad: number; precio?: number } {
    return typeof valor === 'object' && valor !== null
      && typeof (valor as Record<string, unknown>)['nombre'] === 'string';
  }
}
