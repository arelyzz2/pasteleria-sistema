import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';
import {
  CONFIGURACION_YAPE_STORAGE_KEY,
  ConfiguracionYape,
  MensajeChat,
  PAGOS_MANUALES_STORAGE_KEY,
  PagoManual,
  Pedido,
  Producto
} from '../../api/models';
import { TopbarComponent } from '../topbar/topbar';

type AdminSection = 'perfil' | 'pedidos' | 'pagos' | 'productos' | 'chat';

interface Conversacion {
  nombre: string;
  correo: string;
  color?: string;
}

interface DetalleProductoPedido {
  nombre: string;
  cantidad: number;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, TopbarComponent],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);

  seccion = signal<AdminSection>('perfil');
  productos = signal<Producto[]>([]);
  pedidos = signal<Pedido[]>([]);
  pagosRecibidos = signal<PagoManual[]>([]);
  busquedaPedidos = signal('');
  mensajesChat = signal<MensajeChat[]>([]);
  productosCargando = signal(true);
  pedidosCargando = signal(true);
  chatCargando = signal(true);
  errorProductos = signal('');
  errorPedidos = signal('');
  errorChat = signal('');
  aviso = signal('');
  avisoCorrecto = signal(false);
  guardando = signal(false);
  productoEnEdicion = signal<number | null>(null);
  conversacionActiva = signal('');
  respuestaChat = '';

  nombre = '';
  precio: number | null = null;
  descripcion = '';
  imagenUrl = '';
  perfilNombre = '';
  perfilCorreo = '';
  perfilTelefono = '';
  yapeNumero = '';
  yapeQrDataUrl = '';
  pagoPedidoId = '';
  pagoClienteNombre = '';
  pagoClienteCorreo = '';
  pagoMonto: number | null = null;
  pagoCodigoOperacion = '';
  pagoFechaHora = '';

  conversaciones = computed(() => {
    const porCorreo = new Map<string, Conversacion>();
    for (const mensaje of this.mensajesChat()) {
      porCorreo.set(mensaje.clienteCorreo, {
        nombre: mensaje.clienteNombre,
        correo: mensaje.clienteCorreo,
        color: mensaje.colorPreferido || porCorreo.get(mensaje.clienteCorreo)?.color
      });
    }
    return [...porCorreo.values()].sort((a, b) => a.nombre.localeCompare(b.nombre));
  });

  mensajesActivos = computed(() => this.mensajesChat()
    .filter((mensaje) => mensaje.clienteCorreo === this.conversacionActiva()));

  pedidosFiltrados = computed(() => {
    const texto = this.normalizar(this.busquedaPedidos().trim());
    if (!texto) return this.pedidos();
    return this.pedidos().filter((pedido) => this.normalizar([
      pedido.id,
      pedido.clienteNombre,
      pedido.clienteCorreo,
      pedido.estado,
      this.mensajePedido(pedido.detalle),
      this.indicacionesPedido(pedido.detalle),
      this.colorPreferidoPedido(pedido.detalle)
    ].join(' ')).includes(texto));
  });

  ngOnInit() {
    this.cargarPerfil();
    this.cargarConfiguracionYape();
    this.cargarPagosManuales();
    this.pagoFechaHora = this.fechaHoraLocalActual();
    this.cargarProductos();
    this.cargarPedidos();
    this.cargarMensajes();
  }

  seleccionarSeccion(seccion: AdminSection) {
    this.seccion.set(seccion);
    this.aviso.set('');
  }

  cargarPerfil() {
    const usuario = this.auth.usuario();
    const almacenado = localStorage.getItem(`dulce-perfil-${usuario?.id ?? 'admin'}`);
    const perfil = almacenado ? JSON.parse(almacenado) as { nombre?: string; correo?: string; telefono?: string } : {};
    this.perfilNombre = perfil.nombre || usuario?.nombre || '';
    this.perfilCorreo = perfil.correo || usuario?.correo || '';
    this.perfilTelefono = perfil.telefono || '';
  }

  guardarPerfil() {
    const nombre = this.perfilNombre.trim();
    const correo = this.perfilCorreo.trim();
    if (!nombre || !correo) {
      this.mostrarAviso('Completa tu nombre y correo para guardar el perfil.', false);
      return;
    }
    const usuario = this.auth.usuario();
    try {
      localStorage.setItem(`dulce-perfil-${usuario?.id ?? 'admin'}`, JSON.stringify({
        nombre,
        correo,
        telefono: this.perfilTelefono.trim()
      }));
      localStorage.setItem(CONFIGURACION_YAPE_STORAGE_KEY, JSON.stringify({
        numero: this.yapeNumero.trim(),
        qrDataUrl: this.yapeQrDataUrl
      } satisfies ConfiguracionYape));
    } catch {
      this.mostrarAviso('No se pudo guardar el perfil o el QR en este navegador. Revisa el espacio disponible.', false);
      return;
    }
    if (usuario) this.auth.guardar({ ...usuario, nombre, correo });
    this.mostrarAviso('Perfil y datos de Yape guardados en este navegador.', true);
  }

  cargarConfiguracionYape() {
    const guardada = localStorage.getItem(CONFIGURACION_YAPE_STORAGE_KEY);
    if (!guardada) return;
    try {
      const datos = JSON.parse(guardada) as Partial<ConfiguracionYape>;
      this.yapeNumero = typeof datos.numero === 'string' ? datos.numero : '';
      this.yapeQrDataUrl = typeof datos.qrDataUrl === 'string' ? datos.qrDataUrl : '';
    } catch {
      this.mostrarAviso('No se pudo leer la configuración local de Yape. Vuelve a guardarla desde el perfil.', false);
    }
  }

  cargarPagosManuales() {
    const guardados = localStorage.getItem(PAGOS_MANUALES_STORAGE_KEY);
    if (!guardados) return;
    try {
      const pagos = JSON.parse(guardados) as PagoManual[];
      if (!Array.isArray(pagos)) throw new Error('Formato de pagos no válido');
      this.pagosRecibidos.set(pagos);
    } catch {
      this.mostrarAviso('No se pudo leer el historial local de pagos. No registres nuevos pagos hasta revisar el almacenamiento.', false);
    }
  }

  cargarProductos() {
    this.productosCargando.set(true);
    this.errorProductos.set('');
    this.api.productos().subscribe({
      next: (lista) => {
        this.productos.set(lista);
        this.productosCargando.set(false);
      },
      error: () => {
        this.errorProductos.set('No se pudo cargar el catálogo. Comprueba que el servidor esté activo.');
        this.productosCargando.set(false);
      }
    });
  }

  cargarPedidos() {
    this.pedidosCargando.set(true);
    this.errorPedidos.set('');
    this.api.pedidos().subscribe({
      next: (lista) => {
        this.pedidos.set(lista);
        this.pedidosCargando.set(false);
      },
      error: () => {
        this.errorPedidos.set('No se pudieron cargar los pedidos. Comprueba que el servidor esté activo.');
        this.pedidosCargando.set(false);
      }
    });
  }

  cargarMensajes() {
    this.chatCargando.set(true);
    this.errorChat.set('');
    this.api.mensajesChat().subscribe({
      next: (lista) => {
        this.mensajesChat.set(lista);
        if (!this.conversacionActiva() && lista.length) {
          this.conversacionActiva.set(lista[0].clienteCorreo);
        }
        this.chatCargando.set(false);
      },
      error: () => {
        this.errorChat.set('No se pudo cargar el chat. Comprueba que el servidor esté activo.');
        this.chatCargando.set(false);
      }
    });
  }

  guardarProducto() {
    const nombre = this.nombre.trim();
    if (!nombre || this.precio === null || !Number.isFinite(Number(this.precio)) || Number(this.precio) < 0) {
      this.mostrarAviso('Escribe un nombre y un precio válido para el producto.', false);
      return;
    }

    const producto: Producto = {
      nombre,
      precio: Number(this.precio),
      descripcion: this.descripcion.trim() || undefined,
      imagenUrl: this.imagenUrl.trim() || undefined
    };
    const id = this.productoEnEdicion();
    this.guardando.set(true);
    this.aviso.set('');
    const guardar = id === null
      ? this.api.crearProducto(producto)
      : this.api.actualizarProducto(id, producto);

    guardar.subscribe({
      next: () => {
        this.guardando.set(false);
        this.limpiarFormularioProducto();
        this.cargarProductos();
        this.mostrarAviso(id === null ? 'Producto agregado al catálogo.' : 'Producto actualizado.', true);
      },
      error: () => {
        this.guardando.set(false);
        this.mostrarAviso('No se pudo guardar el producto. Revisa la conexión con el servidor.', false);
      }
    });
  }

  editarProducto(producto: Producto) {
    if (producto.id === undefined) return;
    this.productoEnEdicion.set(producto.id);
    this.nombre = producto.nombre;
    this.precio = producto.precio;
    this.descripcion = producto.descripcion || '';
    this.imagenUrl = producto.imagenUrl || '';
    this.seccion.set('productos');
    this.aviso.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  eliminarProducto(producto: Producto) {
    if (producto.id === undefined || !window.confirm(`¿Quitar "${producto.nombre}" del catálogo?`)) return;
    this.api.eliminarProducto(producto.id).subscribe({
      next: () => {
        this.productos.update((lista) => lista.filter((item) => item.id !== producto.id));
        this.mostrarAviso('Producto retirado del catálogo.', true);
        if (this.productoEnEdicion() === producto.id) this.limpiarFormularioProducto();
      },
      error: () => this.mostrarAviso('No se pudo retirar el producto del catálogo.', false)
    });
  }

  cargarImagen(event: Event) {
    const archivo = (event.target as HTMLInputElement).files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      this.mostrarAviso('Selecciona un archivo de imagen válido.', false);
      return;
    }

    const urlTemporal = URL.createObjectURL(archivo);
    const imagen = new Image();
    imagen.onload = () => {
      URL.revokeObjectURL(urlTemporal);
      const escala = Math.min(1, 1200 / Math.max(imagen.width, imagen.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.max(1, Math.round(imagen.width * escala));
      lienzo.height = Math.max(1, Math.round(imagen.height * escala));
      const contexto = lienzo.getContext('2d');
      if (!contexto) {
        this.mostrarAviso('No se pudo preparar la imagen seleccionada.', false);
        return;
      }
      contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      lienzo.toBlob((blob) => {
        if (!blob) {
          this.mostrarAviso('No se pudo comprimir la imagen seleccionada.', false);
          return;
        }
        const lector = new FileReader();
        lector.onload = () => {
          this.imagenUrl = String(lector.result);
          this.mostrarAviso('Imagen lista para guardar.', true);
        };
        lector.onerror = () => this.mostrarAviso('No se pudo leer la imagen.', false);
        lector.readAsDataURL(blob);
      }, 'image/jpeg', 0.78);
    };
    imagen.onerror = () => {
      URL.revokeObjectURL(urlTemporal);
      this.mostrarAviso('No se pudo abrir la imagen seleccionada.', false);
    };
    imagen.src = urlTemporal;
  }

  cargarQrYape(event: Event) {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      this.mostrarAviso('Selecciona una imagen válida para el QR de Yape.', false);
      input.value = '';
      return;
    }
    if (archivo.size > 1_500_000) {
      this.mostrarAviso('El QR debe pesar menos de 1.5 MB para guardarse en este navegador.', false);
      input.value = '';
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result !== 'string') {
        this.mostrarAviso('No se pudo leer la imagen QR seleccionada.', false);
        return;
      }
      this.yapeQrDataUrl = lector.result;
      this.mostrarAviso('QR de Yape listo; guarda el perfil para publicarlo en la tienda.', true);
    };
    lector.onerror = () => this.mostrarAviso('No se pudo leer la imagen QR seleccionada.', false);
    lector.readAsDataURL(archivo);
  }

  quitarQrYape() {
    this.yapeQrDataUrl = '';
  }

  cambiarEstado(pedido: Pedido, event: Event) {
    const valor = (event.target as HTMLSelectElement).value;
    if (!this.esEstadoPedido(valor)) return;
    const estado = valor;
    this.api.actualizarEstadoPedido(pedido.id, estado).subscribe({
      next: (actualizado) => this.pedidos.update((lista) =>
        lista.map((item) => item.id === actualizado.id ? actualizado : item)
      ),
      error: () => this.mostrarAviso('No se pudo actualizar el estado del pedido.', false)
    });
  }

  eliminarPedido(pedido: Pedido) {
    if (!window.confirm(`¿Eliminar permanentemente el pedido #${pedido.id} de ${pedido.clienteNombre}? Esta acción no se puede deshacer.`)) return;
    this.api.eliminarPedido(pedido.id).subscribe({
      next: () => {
        this.pedidos.update((lista) => lista.filter((item) => item.id !== pedido.id));
        this.mostrarAviso(`Pedido #${pedido.id} eliminado.`, true);
      },
      error: () => this.mostrarAviso('No se pudo eliminar el pedido. Comprueba la conexión con el servidor.', false)
    });
  }

  seleccionarPedidoParaPago(id: string) {
    this.pagoPedidoId = id;
    const pedido = this.pedidos().find((item) => item.id === Number(id));
    if (!pedido) {
      this.pagoClienteNombre = '';
      this.pagoClienteCorreo = '';
      this.pagoMonto = null;
      return;
    }
    this.pagoClienteNombre = pedido.clienteNombre;
    this.pagoClienteCorreo = pedido.clienteCorreo;
    this.pagoMonto = pedido.total;
  }

  registrarPagoManual() {
    const pedido = this.pedidos().find((item) => item.id === Number(this.pagoPedidoId));
    const clienteNombre = this.pagoClienteNombre.trim();
    const clienteCorreo = this.pagoClienteCorreo.trim();
    const codigoOperacion = this.pagoCodigoOperacion.trim();
    const monto = Number(this.pagoMonto);
    if (!pedido || !clienteNombre || !clienteCorreo || !codigoOperacion
        || !this.pagoFechaHora || !Number.isFinite(monto) || monto <= 0) {
      this.mostrarAviso('Completa pedido, pagador, monto, código de operación y fecha/hora.', false);
      return;
    }

    const pago: PagoManual = {
      id: this.pagosRecibidos().reduce((mayor, actual) => Math.max(mayor, actual.id), 0) + 1,
      pedidoId: pedido.id,
      clienteNombre,
      clienteCorreo,
      monto,
      codigoOperacion,
      fechaHora: this.pagoFechaHora,
      detallePedido: this.mensajePedido(pedido.detalle)
    };
    const pagos = [pago, ...this.pagosRecibidos()];
    try {
      localStorage.setItem(PAGOS_MANUALES_STORAGE_KEY, JSON.stringify(pagos));
    } catch {
      this.mostrarAviso('No se pudo guardar el registro de pago en este navegador.', false);
      return;
    }

    this.pagosRecibidos.set(pagos);
    this.pagoPedidoId = '';
    this.pagoClienteNombre = '';
    this.pagoClienteCorreo = '';
    this.pagoMonto = null;
    this.pagoCodigoOperacion = '';
    this.pagoFechaHora = this.fechaHoraLocalActual();
    this.mostrarAviso('Pago anotado localmente como pendiente de verificación manual.', true);
  }

  abrirConversacion(correo: string) {
    this.conversacionActiva.set(correo);
  }

  responderChat() {
    const conversacion = this.conversaciones().find((item) => item.correo === this.conversacionActiva());
    const texto = this.respuestaChat.trim();
    if (!conversacion || !texto) return;
    this.api.enviarMensajeChat({
      clienteNombre: conversacion.nombre,
      clienteCorreo: conversacion.correo,
      texto,
      remitente: 'ADMIN'
    }).subscribe({
      next: (mensaje) => {
        this.mensajesChat.update((lista) => [...lista, mensaje]);
        this.respuestaChat = '';
      },
      error: () => this.mostrarAviso('No se pudo enviar la respuesta.', false)
    });
  }

  limpiarFormularioProducto() {
    this.productoEnEdicion.set(null);
    this.nombre = '';
    this.precio = null;
    this.descripcion = '';
    this.imagenUrl = '';
  }

  mensajePedido(detalle: string): string {
    const datos = this.leerDetallePedido(detalle);
    const productos = Array.isArray(datos)
      ? datos
      : this.esRegistro(datos) && Array.isArray(datos['productos'])
        ? datos['productos']
        : [];
    const resumen = productos
      .filter((producto): producto is Record<string, unknown> => this.esRegistro(producto))
      .map((producto) => {
        const nombre = typeof producto['nombre'] === 'string' ? producto['nombre'] : 'Producto';
        const cantidad = typeof producto['cantidad'] === 'number' ? producto['cantidad'] : 1;
        return `${nombre} × ${cantidad}`;
      })
      .join(', ');
    return resumen || detalle || 'Detalle no disponible';
  }

  indicacionesPedido(detalle: string): string {
    const personalizacion = this.personalizacionDePedido(detalle);
    return personalizacion?.indicaciones || '';
  }

  colorPreferidoPedido(detalle: string): string {
    const personalizacion = this.personalizacionDePedido(detalle);
    return personalizacion?.color || '';
  }

  private personalizacionDePedido(detalle: string): { indicaciones?: string; color?: string } | null {
    const datos = this.leerDetallePedido(detalle);
    if (!this.esRegistro(datos) || !this.esRegistro(datos['personalizacion'])) return null;
    const personalizacion = datos['personalizacion'];
    return {
      indicaciones: typeof personalizacion['indicaciones'] === 'string'
        ? personalizacion['indicaciones']
        : undefined,
      color: typeof personalizacion['color'] === 'string' && /^#[\da-f]{6}$/i.test(personalizacion['color'])
        ? personalizacion['color']
        : undefined
    };
  }

  private leerDetallePedido(detalle: string): unknown {
    try {
      return JSON.parse(detalle) as unknown;
    } catch {
      return null;
    }
  }

  private esRegistro(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
  }

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  private fechaHoraLocalActual(): string {
    const ahora = new Date();
    return new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
  }

  private esEstadoPedido(estado: string): estado is Pedido['estado'] {
    return ['RECIBIDO', 'EN_PREPARACION', 'LISTO', 'ENTREGADO', 'CANCELADO'].includes(estado);
  }

  private mostrarAviso(mensaje: string, correcto: boolean) {
    this.aviso.set(mensaje);
    this.avisoCorrecto.set(correcto);
  }
}
