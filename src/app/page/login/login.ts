import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';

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
    this.registroAviso.set(
      'No se creó la cuenta: falta conectar el servicio de registro del servidor.'
    );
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
        const msg = err?.error?.error || 'No se pudo conectar con el servidor (¿backend en :8081?)';
        this.error.set(msg);
      }
    });
  }
}
