import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);

  correo = '';
  password = '';
  error = signal('');
  cargando = signal(false);
  vista = signal<'login' | 'registro'>(
    this.route.snapshot.queryParamMap.get('registro') === '1' ? 'registro' : 'login'
  );
  nombreRegistro = '';
  correoRegistro = '';
  passwordRegistro = '';
  registroAviso = signal('');

  mostrarRegistro() {
    this.error.set('');
    this.registroAviso.set('');
    this.vista.set('registro');
  }

  mostrarLogin() {
    this.registroAviso.set('');
    this.nombreRegistro = '';
    this.correoRegistro = '';
    this.passwordRegistro = '';
    this.vista.set('login');
  }

  mostrarAvisoRegistro() {
    const nombre = this.nombreRegistro.trim();
    const correo = this.correoRegistro.trim();
    const password = this.passwordRegistro;

    if (!nombre || !correo || !password) {
      this.registroAviso.set('Por favor completa nombre, correo y contraseña.');
      return;
    }

    this.registroAviso.set('');
    this.cargando.set(true);

    // Si tu backend usa otra ruta (ej: /usuarios o /auth/register), cámbiala aquí:
    const urlRegistro = `${environment.apiUrl}/auth/registro`;

    this.http.post(urlRegistro, { nombre, correo, password }).subscribe({
      next: () => {
        this.cargando.set(false);
        this.correo = correo;
        this.password = '';
        this.nombreRegistro = '';
        this.correoRegistro = '';
        this.passwordRegistro = '';
        this.vista.set('login');
        this.error.set('Cuenta creada correctamente. Ya puedes iniciar sesión.');
      },
      error: (err) => {
        this.cargando.set(false);
        const msg =
          err?.error?.error ||
          err?.error?.message ||
          'No se pudo crear la cuenta en el servidor.';
        this.registroAviso.set(msg);
      }
    });
  }

  enviar() {
    this.error.set('');
    this.cargando.set(true);

    this.api.login({ correo: this.correo.trim(), password: this.password }).subscribe({
      next: (u) => {
        this.auth.guardar(u);
        this.auth.redirigirSegunRol(u);
      },
      error: (err) => {
        this.cargando.set(false);
        const msg = err?.error?.error || 'No se pudo conectar con el servidor.';
        this.error.set(msg);
      }
    });
  }
}
