import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

/**
 * Componente modal reutilizable para mostrar formularios de creación o edición.
 * Su visibilidad y título se controlan externamente mediante propiedades.
 * Emite un evento cuando se solicita el cierre del modal.
 */
@Component({
  selector: 'app-shared-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './shared-modal.component.html',
  styleUrl: './shared-modal.component.scss'
})
export class SharedModalComponent {

  @Input() visible: boolean = false;
  @Input() title: string = '';
  @Output() close = new EventEmitter<void>();

  /**
   * Método que emite el evento de cierre del modal.
   * Puede ser llamado desde el botón de cerrar o acciones internas.
   */
  onClose(): void {
    this.close.emit();
  }

}
