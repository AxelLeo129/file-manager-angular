import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

/**
 * Componente raíz de la aplicación.
 * Configura el idioma predeterminado y detecta el idioma del navegador al iniciar.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  /**
   * Constructor del componente raíz.
   * Configura los idiomas disponibles y establece el idioma activo
   * según el idioma del navegador o 'es' por defecto.
   *
   * @param translate Servicio de traducción que permite gestionar los idiomas.
   */
  constructor(private translate: TranslateService) {
    translate.addLangs(['en', 'es']);
    translate.setDefaultLang('es');

    const browserLang = translate.getBrowserLang();
    translate.use(browserLang?.match(/en|es/) ? browserLang : 'es');
  }

}
