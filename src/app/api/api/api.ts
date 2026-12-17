export * from './authController.service';
import { AuthControllerService } from './authController.service';
export * from './chatController.service';
import { ChatControllerService } from './chatController.service';
export * from './pedidoController.service';
import { PedidoControllerService } from './pedidoController.service';
export * from './productoController.service';
import { ProductoControllerService } from './productoController.service';
export const APIS = [AuthControllerService, ChatControllerService, PedidoControllerService, ProductoControllerService];
