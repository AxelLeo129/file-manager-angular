import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

/**
 * Servicio para mostrar notificaciones tipo *toast* usando SweetAlert2.
 *
 * Este servicio está disponible globalmente gracias a `providedIn: 'root'`.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {

  /**
   * Instancia preconfigurada de SweetAlert para notificaciones tipo *toast*.
   * - Posición superior derecha.
   * - Duración de 3 segundos.
   * - Sin botón de confirmación.
   */
  private Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    customClass: {
      popup: 'swal2-toast'
    }
  });

  /**
   * Muestra un mensaje de éxito.
   * @param message Mensaje a mostrar en el *toast*.
   */
  success(message: string) {
    this.Toast.fire({ icon: 'success', title: message });
  }

  /**
   * Muestra un mensaje de error.
   * @param message Mensaje a mostrar en el *toast*.
   */
  error(message: string) {
    this.Toast.fire({ icon: 'error', title: message });
  }

  /**
   * Muestra un mensaje informativo.
   * @param message Mensaje a mostrar en el *toast*.
   */
  info(message: string) {
    this.Toast.fire({ icon: 'info', title: message });
  }

  /**
   * Muestra una advertencia.
   * @param message Mensaje a mostrar en el *toast*.
   */
  warning(message: string) {
    this.Toast.fire({ icon: 'warning', title: message });
  }
}
