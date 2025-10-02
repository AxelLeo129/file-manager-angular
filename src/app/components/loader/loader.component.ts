import { Component } from '@angular/core';

/*
  * Componente de carga que se muestra durante operaciones asíncronas.
  * Este componente puede ser utilizado para indicar al usuario que una
  * operación está en curso, como una solicitud HTTP o una carga de datos.
  */
@Component({
  selector: 'app-loader',
  imports: [],
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.scss'
})
export class LoaderComponent { }
