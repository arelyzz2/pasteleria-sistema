import { Component, Input, inject } from '@angular/core';
import { AuthService } from '../../api/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class TopbarComponent {
  @Input() titulo = 'Dulce Capricho';
  auth = inject(AuthService);
}
