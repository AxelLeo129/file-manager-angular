import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IconDefinition, faCircleUser } from '@fortawesome/free-solid-svg-icons';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

/**
 * Componente de navegación principal (barra superior).
 * Incluye iconografía, selección de idioma y navegación por rutas.
 */
@Component({
  selector: 'app-nav',
  imports: [FontAwesomeModule, RouterModule, TranslateModule],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent {

  public faCircleUser: IconDefinition = faCircleUser;
  public isMenuOpen: boolean = false;

  /**
   * Constructor del componente.
   * @param translate Servicio de traducción para cambiar el idioma de la aplicación.
   */
  constructor(public translate: TranslateService) { }

  /**
   * Cambia el idioma de la aplicación según la opción seleccionada por el usuario.
   * @param event Evento de cambio en el elemento `<select>` del idioma.
   */
  cambiarIdioma(event: Event) {
    const select = event.target as HTMLSelectElement;
    const lang = select.value;
    this.translate.use(lang);
  }


  cambiarIdiomaManual(lang: string) {
  if (lang !== this.translate.currentLang) {
    this.translate.use(lang);
  }
  }


}
