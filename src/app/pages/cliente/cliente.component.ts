import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Producto } from '../../core/models';
import { ProductoControllerService } from '../../api';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './cliente.component.html',
  styleUrl: './cliente.component.scss'
})
export class ClienteComponent implements OnInit {
  private api = inject(ApiService);
  private productoOpenApi = inject(ProductoControllerService);
  auth = inject(AuthService);

  productos = signal<Producto[]>([]);
  error = signal(false);
  cargando = signal(true);

  filtroNombre = '';
  filtroCategoria = '';
  filtroRecomendado?: boolean;
  filtroPrecioMin?: number;
  filtroPrecioMax?: number;

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.cargando.set(true);
    this.error.set(false);

    this.productoOpenApi.filtrar(
      this.filtroNombre || undefined,
      this.filtroCategoria || undefined,
      this.filtroRecomendado,
      this.filtroPrecioMin,
      this.filtroPrecioMax
    ).subscribe({
      next: (res) => {
        this.productos.set((res.data as Producto[]) ?? []);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      }
    });
  }

  limpiar() {
    this.filtroNombre = '';
    this.filtroCategoria = '';
    this.filtroRecomendado = undefined;
    this.filtroPrecioMin = undefined;
    this.filtroPrecioMax = undefined;
    this.buscar();
  }

  img(p: Producto) {
    return p.imagenUrl || 'https://via.placeholder.com/400x180?text=Pastel';
  }
}