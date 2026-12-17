import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Producto } from '../../core/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);

  productos = signal<Producto[]>([]);
  cargando = signal(true);
  error = signal(false);

  // formulario
  nombre = '';
  precio: number | null = null;
  descripcion = '';
  imagenUrl = '';
  msg = signal('');
  msgOk = signal(false);
  guardando = signal(false);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.productos().subscribe({
      next: (lista) => {
        this.productos.set(lista);
        this.cargando.set(false);
        this.error.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      }
    });
  }

  guardar() {
    this.msg.set('');
    this.guardando.set(true);

    const p: Producto = {
      nombre: this.nombre.trim(),
      precio: Number(this.precio),
      descripcion: this.descripcion.trim() || undefined,
      imagenUrl: this.imagenUrl.trim() || undefined
    };

    this.api.crearProducto(p).subscribe({
      next: () => {
        this.msg.set('¡Pastel guardado correctamente!');
        this.msgOk.set(true);
        this.guardando.set(false);
        this.nombre = '';
        this.precio = null;
        this.descripcion = '';
        this.imagenUrl = '';
        this.cargar();
      },
      error: () => {
        this.msg.set('No se pudo guardar. ¿Backend en :8081?');
        this.msgOk.set(false);
        this.guardando.set(false);
      }
    });
  }

  img(p: Producto) {
    return p.imagenUrl || 'https://via.placeholder.com/50';
  }
}
