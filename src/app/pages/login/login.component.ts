import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  correo = '';
  password = '';
  error = signal('');
  cargando = signal(false);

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
