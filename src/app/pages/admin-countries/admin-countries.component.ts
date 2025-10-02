  import { Component, OnInit } from '@angular/core';
  import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
  import { RouterModule } from '@angular/router';
  import { GeneralService } from '../../services/general.service';
  import { Country } from '../../models/interfaces/country';
  import { LoaderComponent } from '../../components/loader/loader.component';
  import { faPencil, IconDefinition, faTrash } from '@fortawesome/free-solid-svg-icons';
  import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
  import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
  import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';
  import Swal from 'sweetalert2';
  import { TranslateModule, TranslateService } from '@ngx-translate/core';
  import { CommonModule } from '@angular/common';
  import { COUNTRIES } from '../../utils/constants';
  import { NgSelectModule } from '@ng-select/ng-select';
import { SortDirection } from '../../models/types/filter';
import { ToastService } from '../../services/toast.service';

  interface CountryPost {
    name?: string;
    code: string;
    id?: string;
  }

  /**
   * Componente para gestionar el catálogo de países.
   * Permite crear, editar, eliminar y filtrar países.
   */
  @Component({
    selector: 'app-admin-countries',
    imports: [AdminNavComponent, RouterModule, LoaderComponent, FontAwesomeModule, FormsModule, SharedModalComponent, ReactiveFormsModule, TranslateModule, CommonModule, NgSelectModule],
    templateUrl: './admin-countries.component.html',
    styleUrl: './admin-countries.component.scss'
  })
  export class AdminCountriesComponent implements OnInit {

    public isLoading: boolean = true;
    public countries: Country[] = [];
    public faPencil: IconDefinition = faPencil;
    public faTrash: IconDefinition = faTrash;
    public filtro: string = '';
    public showModal = false;
    public modalTitle = '';
    public pageSize: number = 5;
    public total: number = 0;
    public currentPage: number = 1;
    public countriesOptions = COUNTRIES;
    public sortBy: string | null = null;
    public sortDirection: SortDirection = null;

    /**
     * Formulario reactivo para crear o editar un país
     */
    public form = new FormGroup({
      id: new FormControl(''),
      name: new FormControl<string | null>(null, [Validators.required])
    });

    /**
     * Constructor del componente
     * @param generalService Servicio general para llamadas HTTP
     */
    constructor(private generalService: GeneralService, private translate: TranslateService, private toastService: ToastService) { }

    /**
     * Hook de inicialización del componente
     * Se ejecuta al montar el componente.
     */
    ngOnInit() {
      this.getData();
    }

    /**
     * Cambia la columna y dirección de ordenamiento.
     * @param column Nombre de la columna a ordenar.
     */
    toggleSort(column: string) {
      if (this.sortBy !== column) {
        this.sortBy = column;
        this.sortDirection = 'asc';
      } else if (this.sortDirection === 'asc') {
        this.sortDirection = 'desc';
      } else if (this.sortDirection === 'desc') {
        this.sortBy = null;
        this.sortDirection = null;
      }

      this.getData();
    }

    /**
     * Abre el modal para crear un nuevo país.
     * Limpia el formulario y actualiza el título.
     */
    openNew() {
      this.modalTitle = this.translate.instant('admin.countries.new');
      this.form.reset();
      this.showModal = true;
    }

    /**
     * Abre el modal para editar un país existente.
     * @param country Objeto `Country` con la información a editar.
     */
    editCountry(country: Country) {
      this.modalTitle = this.translate.instant('admin.countries.edit');
      this.form.patchValue({
        id: country.id.toString(),
        name: country.code
      });
      this.showModal = true;
    }

    /**
     * Muestra un diálogo de confirmación y elimina un país si se confirma.
     * @param country País a eliminar
     */
    deleteCountry(country: Country) {
      Swal.fire({
        title: this.translate.instant('admin.countries.deleteConfirmTitle'),
        text: this.translate.instant('admin.countries.deleteConfirmText', { name: country.name }),
        icon: 'question',
        buttonsStyling: false,
        showCancelButton: true,
        customClass: {
          confirmButton: 'swal2-confirm custom',
          cancelButton: 'swal2-cancel custom'
        },
        confirmButtonText: this.translate.instant('admin.countries.deleteConfirmYes'),
        cancelButtonText: this.translate.instant('admin.countries.deleteConfirmNo')
      }).then((result) => {
        if (result.isConfirmed) {
          this.isLoading = true;
          this.generalService.delete(`/countries/${country.id}`).then(() => {
            this.getData();
          }).finally(() => this.isLoading = false);
        }
      })
    }

    /**
     * Guarda un nuevo país o actualiza uno existente según si el campo `id` está presente.
     */
    async save() {
      this.isLoading = true;
      const data: CountryPost = {
        code: (this.form.value.name ?? '') as string,
        id: this.form.value.id ?? ''
      };

      const name = this.countriesOptions.find(c => c.code === data.code)?.name;
      if (name) data.name = name;

      const confirmResult = await Swal.fire({
        icon: 'question',
        title: this.translate.instant('general.confirmTitle'),
        showCancelButton: true,
        confirmButtonText: this.translate.instant('general.yes'),
        cancelButtonText: this.translate.instant('general.cancel'),
        customClass: {
          confirmButton: 'swal2-confirm custom',
          cancelButton: 'swal2-cancel custom'
        }
      });

      if (!confirmResult.isConfirmed) {
        this.isLoading = false;
        return;
      }

      const isNew = !data.id;
      const request = !data.id ? this.generalService.post<Country, any>('/countries', data) : this.generalService.put<Country, any>('/countries', data.id, data);

      request.then(() => {
        if (isNew) {
          this.toastService.success(this.translate.instant('general.createSuccess'));
        } else {
          this.toastService.success(this.translate.instant('general.updateSuccess'));
        }

        this.getData();
        this.showModal = false;

      }).catch(err => {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text:  this.translate.instant(err.error.message || 'admin.users.errors.generic_list_error'),
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      }).finally(() => {
        this.isLoading = false;
      });

    }

    /**
     * Obtiene la lista completa de países desde la API y la asigna a la propiedad `countries`.
     */
    getData() {
      this.isLoading = true;
      const sortParam = this.sortBy ? `&sortBy=${this.sortBy}&sortDir=${this.sortDirection}` : '';
      this.generalService.get<any>(`/countries?page=${this.currentPage}&pageSize=${this.pageSize}&search=${this.filtro}${sortParam}`).then((response) => {
        if (response) {
          this.countries = response.items;
          this.total = response.total;
        }
      }).catch(err => {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text:  this.translate.instant(err.error.message || 'admin.users.errors.generic_list_error'),
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      }).finally(() => this.isLoading = false);
    }

    /**
     * Calcula las páginas disponibles en base al total de registros.
     */
    get totalPages(): number[] {
      const pages = Math.ceil(this.total / this.pageSize);
      return Array.from({ length: pages }, (_, i) => i + 1);
    }

    /**
     * Cambia la página actual y recarga los datos.
     *
     * @param page Número de página a cargar.
     */
    changePage(page: number) {
      if (page !== this.currentPage) {
        this.currentPage = page;
        this.getData();  // Aquí puedes recargar los datos si es necesario
      }
    }

    /**
     * Reinicia a la primera página y aplica el filtro de búsqueda.
     */
    onSearchChange() {
      this.currentPage = 1;
      this.getData();
    }

  }
