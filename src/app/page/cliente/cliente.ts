import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../api/api.service';
import { AuthService } from '../../api/auth.service';
import { CONFIGURACION_YAPE_STORAGE_KEY, ConfiguracionYape, MensajeChat, Producto } from '../../api/models';
import { ProductoControllerService } from '../../api';

type PaginaCliente = 'inicio' | 'categorias' | 'tienda' | 'nosotros' | 'historias' | 'como-pedir';

interface ProductoTienda extends Producto {
  categoria: string;
  esMuestra: boolean;
}

interface ArticuloCarrito {
  producto: ProductoTienda;
  cantidad: number;
}

interface ResenaSatisfaccion {
  id: string;
  nombre: string;
  calificacion: number;
  comentario: string;
  creadaEn: string;
}

const CARRITO_STORAGE_KEY = 'dulce-carrito-cliente';
const FAVORITOS_STORAGE_KEY = 'dulce-favoritos-cliente';
const RESENAS_STORAGE_KEY = 'dulce-resenas-satisfaccion';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './cliente.html',
  styleUrl: './cliente.css'
})
export class ClienteComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private productoOpenApi = inject(ProductoControllerService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  auth = inject(AuthService);

  readonly categorias = ['Todo', 'Tortas', 'Chocolate', 'Frutas', 'Cheesecakes'];
  readonly calificaciones = [1, 2, 3, 4, 5];
  pagina = signal<PaginaCliente>('inicio');
  private readonly imagenesRespaldo = [
    '/images/login-cake.jpg',
    '/images/cake-berry.jpg',
    '/images/cake-cream.jpg',
    '/images/cake-strawberry.jpg',
    '/images/cake-dessert.jpg'
  ];
  private readonly productosMuestra: ProductoTienda[] = [
    {
      id: -1,
      nombre: 'Torta de chocolate intenso',
      precio: 72,
      descripcion: 'Bizcocho húmedo de cacao con crema suave de chocolate.',
      imagenUrl: '/images/login-cake.jpg',
      categoria: 'Chocolate',
      esMuestra: true
    },
    {
      id: -2,
      nombre: 'Cheesecake de frutos rojos',
      precio: 58,
      descripcion: 'Relleno cremoso, base crocante y berries frescos.',
      imagenUrl: '/images/cake-berry.jpg',
      categoria: 'Cheesecakes',
      esMuestra: true
    },
    {
      id: -3,
      nombre: 'Tiramisú de la casa',
      precio: 46,
      descripcion: 'Capas delicadas de café, cacao y crema artesanal.',
      imagenUrl: '/images/cake-strawberry.jpg',
      categoria: 'Chocolate',
      esMuestra: true
    },
    {
      id: -4,
      nombre: 'Cheesecake clásico',
      precio: 54,
      descripcion: 'Suave, dorado y terminado con frutos oscuros.',
      imagenUrl: '/images/cake-cream.jpg',
      categoria: 'Cheesecakes',
      esMuestra: true
    },
    {
      id: -5,
      nombre: 'Postre de fresa y vainilla',
      precio: 32,
      descripcion: 'Crema ligera con fresas y un toque de vainilla.',
      imagenUrl: '/images/cake-dessert.jpg',
      categoria: 'Frutas',
      esMuestra: true
    },
    {
      id: -6,
      nombre: 'Tarta de berries',
      precio: 62,
      descripcion: 'Bizcocho esponjoso, crema y frutos rojos de temporada.',
      imagenUrl: '/images/cake-berry.jpg',
      categoria: 'Frutas',
      esMuestra: true
    },
    {
      id: -7,
      nombre: 'Torta de vainilla y fresas',
      precio: 68,
      descripcion: 'Bizcocho suave de vainilla con crema y fresas frescas.',
      imagenUrl: '/images/cake-strawberry.jpg',
      categoria: 'Tortas',
      esMuestra: true
    }
  ];

  private productosApi = signal<ProductoTienda[]>([]);
  productosCatalogo = computed(() => {
    const productos = this.productosApi();
    if (this.error() || productos.length === 0) {
      return this.productosMuestra;
    }

    const nombresExistentes = new Set(productos.map((producto) => this.normalizar(producto.nombre)));
    return [
      ...productos,
      ...this.productosMuestra.filter((producto) => !nombresExistentes.has(this.normalizar(producto.nombre)))
    ];
  });
  productosFiltrados = computed(() => {
    const texto = this.normalizar(this.busqueda());
    const categoria = this.categoriaActiva();
    const favoritos = this.favoritos();

    return this.productosCatalogo().filter((producto) => {
      const coincideTexto = !texto || this.normalizar(
        `${producto.nombre} ${producto.descripcion || ''} ${this.categoriaDe(producto)}`
      ).includes(texto);
      const coincideCategoria = categoria === 'Todo' || this.categoriaDe(producto) === categoria;
      const coincideFavoritos = !this.soloFavoritos() || favoritos.includes(this.claveProducto(producto));
      return coincideTexto && coincideCategoria && coincideFavoritos;
    });
  });
  cantidadCarrito = computed(() => this.carrito().reduce((total, item) => total + item.cantidad, 0));
  totalCarrito = computed(() => this.carrito().reduce(
    (total, item) => total + item.producto.precio * item.cantidad,
    0
  ));

  cargando = signal(true);
  error = signal(false);
  busqueda = signal('');
  categoriaActiva = signal('Todo');
  soloFavoritos = signal(false);
  favoritos = signal<string[]>([]);
  carrito = signal<ArticuloCarrito[]>([]);
  carritoAbierto = signal(false);
  menuUsuarioAbierto = signal(false);
  mensajePedido = signal('');
  pedidoConfirmado = signal('');
  pedidoEnviando = signal(false);
  cantidadesSeleccionadas = signal<Record<string, number>>({});
  configuracionYape = signal<ConfiguracionYape>({ numero: '', qrDataUrl: '' });
  yapeNumeroCopiado = signal(false);
  nombreCliente = '';
  correoCliente = '';
  personalizacionPedido = '';
  colorPedido = '#b37b9b';
  chatAbierto = signal(false);
  chatMensajes = signal<MensajeChat[]>([]);
  chatCargando = signal(false);
  chatEnviando = signal(false);
  chatError = signal('');
  chatNombre = '';
  chatCorreo = '';
  chatTexto = '';
  chatColor = '#b37b9b';
  nombreResena = '';
  comentarioResena = '';
  calificacionResena = signal(5);
  resenas = signal<ResenaSatisfaccion[]>([]);
  mensajeResena = signal('');
  resenaCorrecta = signal(false);
  confirmacionAbierta = signal(false);
  confirmacionMensaje = signal('');
  toastVisible = signal(false);
  toastMensaje = signal('');
  private accionConfirmada: (() => void) | null = null;
  private temporizadorToast: number | null = null;

  abrirConfirmacion(mensaje: string, accion: () => void) {
    this.confirmacionMensaje.set(mensaje);
    this.accionConfirmada = accion;
    this.confirmacionAbierta.set(true);
  }

  cancelarConfirmacion() {
    this.confirmacionAbierta.set(false);
    this.accionConfirmada = null;
  }

  aceptarConfirmacion() {
    const accion = this.accionConfirmada;
    this.confirmacionAbierta.set(false);
    this.accionConfirmada = null;
    accion?.();
  }

  mostrarToast(mensaje: string) {
    this.toastMensaje.set(mensaje);
    this.toastVisible.set(true);
    if (this.temporizadorToast !== null) {
      window.clearTimeout(this.temporizadorToast);
    }
    this.temporizadorToast = window.setTimeout(() => this.toastVisible.set(false), 3500);
  }

  toggleMenuUsuario() {
    this.menuUsuarioAbierto.update((abierto) => !abierto);
  }

  private validarCorreo(correo: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(correo);
  }

  ngOnInit() {
    const ruta = this.route.snapshot.routeConfig?.path || '';
    this.pagina.set(this.paginaDeRuta(ruta));
    const parametros = this.route.snapshot.queryParamMap;
    const categoria = parametros.get('categoria');
    this.categoriaActiva.set(categoria && this.categorias.includes(categoria) ? categoria : 'Todo');
    this.busqueda.set(parametros.get('q') || '');
    this.soloFavoritos.set(parametros.get('favoritos') === '1');
    this.nombreCliente = this.auth.usuario()?.nombre || '';
    this.correoCliente = this.auth.usuario()?.correo || '';
    this.nombreResena = this.auth.usuario()?.nombre || '';
    this.cargarEstadoTienda();
    this.cargarResenas();
    this.cargarConfiguracionYape();
    this.cargarCatalogo();
    window.addEventListener('storage', this.actualizarConfiguracionYape);
    window.scrollTo(0, 0);
  }

  ngOnDestroy() {
    window.removeEventListener('storage', this.actualizarConfiguracionYape);
  }

  async copiarNumeroYape() {
    const numero = this.configuracionYape().numero.trim();
    if (!numero) return;

    try {
      await navigator.clipboard.writeText(numero);
      this.yapeNumeroCopiado.set(true);
      window.setTimeout(() => this.yapeNumeroCopiado.set(false), 2000);
    } catch {
      this.mensajePedido.set('No se pudo copiar el número. Mantén presionado el texto para copiarlo.');
    }
  }

  private actualizarConfiguracionYape = (event: StorageEvent) => {
    if (event.key === CONFIGURACION_YAPE_STORAGE_KEY) {
      this.cargarConfiguracionYape();
    }
  };

  buscarDesdeEncabezado() {
    this.categoriaActiva.set('Todo');
    this.soloFavoritos.set(false);
    this.cargarCatalogo();
    void this.router.navigate(['/tienda'], {
      queryParams: { q: this.busqueda().trim() || null }
    });
  }

  cantidadParaAgregar(producto: ProductoTienda): number {
    return this.cantidadesSeleccionadas()[this.claveProducto(producto)] || 1;
  }

  cambiarCantidadParaAgregar(producto: ProductoTienda, cambio: number) {
    const clave = this.claveProducto(producto);
    this.cantidadesSeleccionadas.update((cantidades) => ({
      ...cantidades,
      [clave]: Math.min(99, Math.max(1, (cantidades[clave] || 1) + cambio))
    }));
  }

  cargarCatalogo() {
    this.cargando.set(true);
    this.error.set(false);

    const nombreFiltro = this.busqueda().trim() || undefined;
    const categoriaFiltro = this.categoriaActiva() !== 'Todo' ? this.categoriaActiva() : undefined;

    this.productoOpenApi.filtrar(nombreFiltro, categoriaFiltro).subscribe({
      next: async (res: any) => {
        let cuerpo = res;
        if (res instanceof Blob) {
          const texto = await res.text();
          cuerpo = JSON.parse(texto);
        }
        const lista: Producto[] = Array.isArray(cuerpo) ? cuerpo : (cuerpo?.data ?? []);
        this.productosApi.set(lista.map((producto) => ({
          ...producto,
          categoria: this.categoriaDe(producto),
          esMuestra: false
        })));
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      }
    });
  }

  img(producto: Producto): string {
    const url = producto.imagenUrl?.trim();
    if (url && !/^https?:\/\/(?:www\.)?ejemplo\.com(?:\/|$)/i.test(url)) {
      return url;
    }

    const categoria = this.categoriaDe(producto);
    if (categoria === 'Chocolate') {
      return this.imagenesRespaldo[0];
    }
    if (categoria === 'Cheesecakes') {
      return this.imagenesRespaldo[2];
    }
    if (categoria === 'Frutas') {
      return this.imagenesRespaldo[1];
    }
    const clave = producto.id ?? producto.nombre.length;
    return this.imagenesRespaldo[Math.abs(clave) % this.imagenesRespaldo.length];
  }

  usarImagenDeRespaldo(event: Event) {
    const imagen = event.target as HTMLImageElement;
    imagen.onerror = null;
    imagen.src = '/images/cake-dessert.jpg';
  }

  categoriaDe(producto: Producto): string {
    if ('categoria' in producto && typeof producto.categoria === 'string' && producto.categoria) {
      return producto.categoria;
    }

    const texto = this.normalizar(`${producto.nombre} ${producto.descripcion || ''}`);
    if (texto.includes('cheesecake') || texto.includes('queso')) {
      return 'Cheesecakes';
    }
    if (texto.includes('fresa') || texto.includes('fruta') || texto.includes('berry') || texto.includes('frutos')) {
      return 'Frutas';
    }
    if (texto.includes('chocolate') || texto.includes('cacao') || texto.includes('tiramisu')) {
      return 'Chocolate';
    }
    return 'Tortas';
  }

  seleccionarCategoria(categoria: string) {
    this.preseleccionarCategoria(categoria);
    this.cargarCatalogo();
    void this.router.navigate(['/tienda'], {
      queryParams: {
        categoria: categoria === 'Todo' ? null : categoria,
        favoritos: null
      }
    });
  }

  preseleccionarCategoria(categoria: string) {
    this.categoriaActiva.set(categoria);
    this.soloFavoritos.set(false);
  }

  usaProductosMuestra(): boolean {
    return this.productosCatalogo().some((producto) => producto.esMuestra);
  }

  alternarFavoritos() {
    const activar = !this.soloFavoritos();
    this.soloFavoritos.set(activar);
    this.categoriaActiva.set('Todo');
    void this.router.navigate(['/tienda'], {
      queryParams: { favoritos: activar ? '1' : null, categoria: null }
    });
  }

  alternarProductoFavorito(producto: ProductoTienda) {
    const clave = this.claveProducto(producto);
    this.favoritos.update((lista) =>
      lista.includes(clave) ? lista.filter((item) => item !== clave) : [...lista, clave]
    );
    this.guardarFavoritos();
  }

  esFavorito(producto: ProductoTienda): boolean {
    return this.favoritos().includes(this.claveProducto(producto));
  }

  agregarAlCarrito(producto: ProductoTienda) {
    const clave = this.claveProducto(producto);
    const cantidad = this.cantidadParaAgregar(producto);
    this.carrito.update((items) => {
      const existente = items.find((item) => this.claveProducto(item.producto) === clave);
      if (existente) {
        return items.map((item) => item === existente
          ? { ...item, cantidad: Math.min(99, item.cantidad + cantidad) }
          : item
        );
      }
      return [...items, { producto, cantidad }];
    });
    this.cantidadesSeleccionadas.update((cantidades) => ({ ...cantidades, [clave]: 1 }));
    this.guardarCarrito();
    this.mensajePedido.set('');
    this.pedidoConfirmado.set('');
  }

  cambiarCantidad(producto: ProductoTienda, cambio: number) {
    const clave = this.claveProducto(producto);
    this.carrito.update((items) => items
      .map((item) => item.producto && this.claveProducto(item.producto) === clave
        ? { ...item, cantidad: item.cantidad + cambio }
        : item
      )
      .filter((item) => item.cantidad > 0)
    );
    this.guardarCarrito();
  }

  quitarDelCarrito(producto: ProductoTienda) {
    const clave = this.claveProducto(producto);
    this.carrito.update((items) => items.filter(
      (item) => this.claveProducto(item.producto) !== clave
    ));
    this.guardarCarrito();
  }

  vaciarCarrito() {
    if (!this.carrito().length) return;
    if (!window.confirm('¿Eliminar todos los productos de tu pedido?')) return;
    this.carrito.set([]);
    this.pedidoConfirmado.set('');
    this.mensajePedido.set('');
    this.guardarCarrito();
  }

  abrirCarrito() {
    this.mensajePedido.set('');
    this.carritoAbierto.set(true);
  }

  cerrarCarrito() {
    this.carritoAbierto.set(false);
  }

  solicitarConfirmacionPedido() {
    const clienteNombre = this.nombreCliente.trim();
    const clienteCorreo = this.correoCliente.trim();
    if (!clienteNombre || !clienteCorreo || !this.carrito().length) {
      this.mensajePedido.set('Completa tu nombre y correo para enviar el pedido.');
      return;
    }
    if (!this.validarCorreo(clienteCorreo)) {
      this.mensajePedido.set('Ingresa un correo electrónico válido.');
      return;
    }
    if (clienteNombre.length < 2) {
      this.mensajePedido.set('El nombre debe tener al menos 2 caracteres.');
      return;
    }
    this.abrirConfirmacion('¿Estás seguro de enviar este pedido?', () => this.confirmarPedido());
  }

  confirmarPedido() {
    const clienteNombre = this.nombreCliente.trim();
    const clienteCorreo = this.correoCliente.trim();

    this.mensajePedido.set('');
    this.pedidoEnviando.set(true);
    this.api.crearPedido({
      clienteNombre,
      clienteCorreo,
      detalle: JSON.stringify({
        productos: this.carrito().map(({ producto, cantidad }) => ({
          nombre: producto.nombre,
          cantidad,
          precio: producto.precio
        })),
        personalizacion: {
          indicaciones: this.personalizacionPedido.trim(),
          color: this.colorPedido
        }
      }),
      total: this.totalCarrito()
    }).subscribe({
      next: (pedido) => {
        this.pedidoEnviando.set(false);
        this.pedidoConfirmado.set(`¡Pedido #${pedido.id} recibido! Nos pondremos en contacto contigo para confirmar los detalles.`);
        this.carrito.set([]);
        this.guardarCarrito();
        this.personalizacionPedido = '';
        this.colorPedido = '#b37b9b';
        this.mensajePedido.set('');
            this.mostrarToast('Pedido enviado correctamente.');
      },
      error: () => {
        this.pedidoEnviando.set(false);
        this.mensajePedido.set('No se pudo enviar el pedido. Inténtalo nuevamente en un momento.');
      }
    });
  }

  abrirChat() {
    this.chatAbierto.set(true);
    this.chatNombre = this.auth.usuario()?.nombre || this.chatNombre;
    this.chatCorreo = this.auth.usuario()?.correo || this.chatCorreo;
    this.cargarMensajesCliente();
  }

  cerrarChat() {
    this.chatAbierto.set(false);
    this.chatError.set('');
  }

  cargarMensajesCliente() {
    const correo = this.chatCorreo.trim();
    if (!correo) return;
    this.chatCargando.set(true);
    this.chatError.set('');
    this.api.mensajesChat(correo).subscribe({
      next: (lista) => {
        this.chatMensajes.set(lista);
        this.chatCargando.set(false);
      },
      error: () => {
        this.chatError.set('No pudimos cargar la conversación. Vuelve a intentarlo.');
        this.chatCargando.set(false);
      }
    });
  }

  enviarMensajeChat() {
    const clienteNombre = this.chatNombre.trim();
    const clienteCorreo = this.chatCorreo.trim();
    const texto = this.chatTexto.trim();
    if (!clienteNombre || !clienteCorreo || !texto) {
      this.chatError.set('Completa tu nombre, correo y mensaje.');
      return;
    }
    if (clienteNombre.length < 2) {
      this.chatError.set('El nombre debe tener al menos 2 caracteres.');
      return;
    }
    if (!this.validarCorreo(clienteCorreo)) {
      this.chatError.set('Ingresa un correo electrónico válido.');
      return;
    }
    if (texto.length < 10) {
      this.chatError.set('Describe tu idea con al menos 10 caracteres.');
      return;
    }
    this.abrirConfirmacion('¿Estás seguro de enviar esta consulta?', () => this.confirmarMensajeChat());
  }

  private confirmarMensajeChat() {
    const clienteNombre = this.chatNombre.trim();
    const clienteCorreo = this.chatCorreo.trim();
    const texto = this.chatTexto.trim();
    this.chatEnviando.set(true);
    this.chatError.set('');
    this.api.enviarMensajeChat({
      clienteNombre,
      clienteCorreo,
      texto,
      colorPreferido: this.chatColor,
      remitente: 'CLIENTE'
    }).subscribe({
      next: (mensaje) => {
        this.chatMensajes.update((lista) => [...lista, mensaje]);
        this.chatTexto = '';
        this.chatEnviando.set(false);
        this.mostrarToast('Consulta enviada correctamente.');
      },
      error: () => {
        this.chatError.set('No se pudo enviar el mensaje. Inténtalo nuevamente.');
        this.chatEnviando.set(false);
      }
    });
  }

  limpiarFiltros() {
    this.busqueda.set('');
    this.categoriaActiva.set('Todo');
    this.soloFavoritos.set(false);
    this.cargarCatalogo();
  }

  elegirCalificacion(calificacion: number) {
    if (this.calificaciones.includes(calificacion)) {
      this.calificacionResena.set(calificacion);
      this.mensajeResena.set('');
    }
  }

  guardarResena() {
    const nombre = this.nombreResena.trim();
    const comentario = this.comentarioResena.trim();
    const calificacion = this.calificacionResena();
    if (!nombre || !comentario || !this.calificaciones.includes(calificacion)) {
      this.mensajeResena.set('Escribe tu nombre, una reseña y selecciona una calificación.');
      this.resenaCorrecta.set(false);
      return;
    }
    if (nombre.length < 2) {
      this.mensajeResena.set('El nombre debe tener al menos 2 caracteres.');
      this.resenaCorrecta.set(false);
      return;
    }
    if (comentario.length < 10) {
      this.mensajeResena.set('Escribe una reseña de al menos 10 caracteres.');
      this.resenaCorrecta.set(false);
      return;
    }
    this.abrirConfirmacion('¿Estás seguro de guardar esta reseña?', () => this.confirmarGuardadoResena());
  }

  private confirmarGuardadoResena() {
    const nombre = this.nombreResena.trim();
    const comentario = this.comentarioResena.trim();
    const calificacion = this.calificacionResena();

    const resena: ResenaSatisfaccion = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nombre,
      calificacion,
      comentario,
      creadaEn: new Date().toISOString()
    };
    const nuevasResenas = [resena, ...this.resenas()].slice(0, 10);
    try {
      localStorage.setItem(RESENAS_STORAGE_KEY, JSON.stringify(nuevasResenas));
    } catch {
      this.mensajeResena.set('No se pudo guardar la reseña en este navegador. Revisa el espacio disponible.');
      this.resenaCorrecta.set(false);
      return;
    }

    this.resenas.set(nuevasResenas);
    this.comentarioResena = '';
    this.calificacionResena.set(5);
    this.mensajeResena.set('¡Gracias por compartir tu experiencia! Tu reseña quedó guardada en este navegador.');
    this.resenaCorrecta.set(true);
    this.mostrarToast('Reseña guardada correctamente.');
  }

  private claveProducto(producto: Producto): string {
    return String(producto.id ?? producto.nombre);
  }

  private paginaDeRuta(ruta: string): PaginaCliente {
    switch (ruta) {
      case 'categorias':
        return 'categorias';
      case 'tienda':
        return 'tienda';
      case 'nosotros':
        return 'nosotros';
      case 'historias':
        return 'historias';
      case 'como-pedir':
        return 'como-pedir';
      default:
        return 'inicio';
    }
  }

  private cargarEstadoTienda() {
    const carritoGuardado = localStorage.getItem(CARRITO_STORAGE_KEY);
    if (carritoGuardado) {
      try {
        const datos = JSON.parse(carritoGuardado) as unknown;
        if (!Array.isArray(datos)) throw new Error('El carrito guardado no es una lista.');
        const articulos = datos.filter((articulo): articulo is ArticuloCarrito => this.esArticuloCarrito(articulo));
        if (articulos.length !== datos.length) throw new Error('El carrito guardado contiene datos no válidos.');
        this.carrito.set(articulos);
      } catch {
        this.carrito.set([]);
        localStorage.removeItem(CARRITO_STORAGE_KEY);
        this.mensajePedido.set('No se pudo recuperar el carrito guardado; empieza uno nuevo.');
      }
    }

    const favoritosGuardados = localStorage.getItem(FAVORITOS_STORAGE_KEY);
    if (favoritosGuardados) {
      try {
        const datos = JSON.parse(favoritosGuardados) as unknown;
        if (!Array.isArray(datos) || !datos.every((item) => typeof item === 'string')) {
          throw new Error('Los favoritos guardados no son válidos.');
        }
        this.favoritos.set(datos);
      } catch {
        this.favoritos.set([]);
        localStorage.removeItem(FAVORITOS_STORAGE_KEY);
      }
    }
  }

  private guardarCarrito() {
    try {
      if (this.carrito().length) {
        localStorage.setItem(CARRITO_STORAGE_KEY, JSON.stringify(this.carrito()));
      } else {
        localStorage.removeItem(CARRITO_STORAGE_KEY);
      }
    } catch {
      this.mensajePedido.set('No se pudo guardar el carrito en este navegador.');
    }
  }

  private guardarFavoritos() {
    try {
      localStorage.setItem(FAVORITOS_STORAGE_KEY, JSON.stringify(this.favoritos()));
    } catch {
      this.mensajePedido.set('No se pudieron guardar tus favoritos en este navegador.');
    }
  }

  private cargarResenas() {
    const resenasGuardadas = localStorage.getItem(RESENAS_STORAGE_KEY);
    if (!resenasGuardadas) return;
    try {
      const datos = JSON.parse(resenasGuardadas) as unknown;
      if (!Array.isArray(datos)) throw new Error('El historial de reseñas no es una lista.');
      const resenasValidas = datos.filter((resena): resena is ResenaSatisfaccion => this.esResenaValida(resena));
      if (resenasValidas.length !== datos.length) throw new Error('El historial contiene reseñas no válidas.');
      this.resenas.set(resenasValidas.slice(0, 10));
    } catch {
      this.mensajeResena.set('No se pudo leer el historial local de reseñas.');
      this.resenaCorrecta.set(false);
    }
  }

  private esArticuloCarrito(valor: unknown): valor is ArticuloCarrito {
    if (typeof valor !== 'object' || valor === null || !('producto' in valor) || !('cantidad' in valor)) {
      return false;
    }
    const articulo = valor as { producto: unknown; cantidad: unknown };
    if (typeof articulo.producto !== 'object' || articulo.producto === null || typeof articulo.cantidad !== 'number') {
      return false;
    }
    const producto = articulo.producto as Partial<ProductoTienda>;
    return typeof producto.nombre === 'string'
      && typeof producto.precio === 'number'
      && Number.isInteger(articulo.cantidad)
      && articulo.cantidad > 0;
  }

  private esResenaValida(valor: unknown): valor is ResenaSatisfaccion {
    if (typeof valor !== 'object' || valor === null) return false;
    const resena = valor as Partial<ResenaSatisfaccion>;
    return typeof resena.id === 'string'
      && typeof resena.nombre === 'string'
      && typeof resena.calificacion === 'number'
      && this.calificaciones.includes(resena.calificacion)
      && typeof resena.comentario === 'string'
      && typeof resena.creadaEn === 'string';
  }

  private cargarConfiguracionYape() {
    const guardada = localStorage.getItem(CONFIGURACION_YAPE_STORAGE_KEY);
    if (!guardada) return;
    try {
      const datos = JSON.parse(guardada) as Partial<ConfiguracionYape>;
      this.configuracionYape.set({
        numero: typeof datos.numero === 'string' ? datos.numero : '',
        qrDataUrl: typeof datos.qrDataUrl === 'string' ? datos.qrDataUrl : ''
      });
    } catch {
      this.configuracionYape.set({ numero: '', qrDataUrl: '' });
    }
  }

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
}