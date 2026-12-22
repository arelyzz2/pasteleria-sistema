import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class PerfilComponent {
  private api = inject(ApiService);
  auth = inject(AuthService);
  nombre = this.auth.usuario()?.nombre || '';
  fotoPerfil = this.auth.usuario()?.fotoPerfil || null;
  cargando = signal(true);
  guardando = signal(false);
  aviso = signal('');
  correcto = signal(false);

  constructor() {
    this.api.perfil().subscribe({
      next: (perfil) => {
        this.nombre = perfil.nombre;
        this.fotoPerfil = perfil.fotoPerfil || null;
        const sesion = this.auth.usuario();
        if (sesion) this.auth.guardar({ ...sesion, ...perfil, token: sesion.token });
        this.cargando.set(false);
      },
      error: () => {
        this.aviso.set('No se pudo cargar tu perfil. Vuelve a iniciar sesión e inténtalo nuevamente.');
        this.cargando.set(false);
      }
    });
  }

  async seleccionarFoto(event: Event) {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      this.mostrarAviso('Elige una imagen JPG, PNG o WebP de hasta 5 MB.', false);
      input.value = '';
      return;
    }
    try {
      const imagen = await createImageBitmap(archivo);
      const canvas = document.createElement('canvas');
      const escala = Math.min(1, 512 / Math.max(imagen.width, imagen.height));
      canvas.width = Math.max(1, Math.round(imagen.width * escala));
      canvas.height = Math.max(1, Math.round(imagen.height * escala));
      const contexto = canvas.getContext('2d');
      if (!contexto) throw new Error('No se pudo procesar la imagen');
      contexto.fillStyle = '#fff';
      contexto.fillRect(0, 0, canvas.width, canvas.height);
      contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
      imagen.close();

      let comprimida = '';
      for (const calidad of [0.82, 0.68, 0.54, 0.4]) {
        comprimida = canvas.toDataURL('image/jpeg', calidad);
        const tamano = Math.ceil((comprimida.length - comprimida.indexOf(',') - 1) * 3 / 4);
        if (tamano <= 430_000) break;
      }
      const tamano = Math.ceil((comprimida.length - comprimida.indexOf(',') - 1) * 3 / 4);
      if (tamano > 450_000) throw new Error('La imagen no se pudo comprimir lo suficiente.');
      this.fotoPerfil = comprimida;
      this.mostrarAviso('Vista previa lista. Guarda los cambios para actualizar tu foto.', true);
    } catch {
      this.mostrarAviso('No se pudo procesar la imagen. Prueba con otro archivo.', false);
    }
    input.value = '';
  }

  guardar() {
    const nombre = this.nombre.trim();
    if (nombre.length < 2 || nombre.length > 80) {
      this.mostrarAviso('El nombre debe tener entre 2 y 80 caracteres.', false);
      return;
    }
    this.guardando.set(true);
    this.aviso.set('');
    this.api.actualizarPerfil({ nombre, fotoPerfil: this.fotoPerfil }).subscribe({
      next: (perfil) => {
        const sesion = this.auth.usuario();
        if (sesion) this.auth.guardar({ ...sesion, ...perfil, token: sesion.token });
        this.nombre = perfil.nombre;
        this.fotoPerfil = perfil.fotoPerfil || null;
        this.guardando.set(false);
        this.mostrarAviso('Tu perfil se actualizó correctamente.', true);
      },
      error: () => {
        this.guardando.set(false);
        this.mostrarAviso('No se pudo guardar el perfil. Comprueba tu conexión e inténtalo nuevamente.', false);
      }
    });
  }

  private mostrarAviso(mensaje: string, correcto: boolean) {
    this.aviso.set(mensaje);
    this.correcto.set(correcto);
  }
}
