import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { GeneralService } from '../../services/general.service';
import { faPencil, faTrash, IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { UserExternal } from '../../models/interfaces/user';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import Swal from 'sweetalert2';
import { Country } from '../../models/interfaces/country';
import { ROLES } from '../../utils/constants';
import { SortDirection } from '../../models/types/filter';
import { ToastService } from '../../services/toast.service';
import { NgSelectModule } from '@ng-select/ng-select';

/**
 * Componente para la administración de usuarios internos y externos.
 * Permite crear, editar, eliminar, activar/desactivar usuarios, con paginación, búsqueda y filtrado por país.
 *
 * Este componente usa Angular standalone, Reactive Forms y SweetAlert para confirmaciones.
 */
@Component({
  selector: 'app-users',
  standalone: true,
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    ReactiveFormsModule,
    SharedModalComponent,
    FormsModule,
    FontAwesomeModule,
    AdminNavComponent,
    LoaderComponent,
    NgSelectModule
  ]
})
export class AdminUsersComponent implements OnInit {

  public users: UserExternal[] = [];
  public isLoading = true;
  public isLoading1 = true;
  public filtro = '';
  public faPencil: IconDefinition = faPencil;
  public faTrash: IconDefinition = faTrash;
  public showModal = false;
  public modalTitle = '';
  public form: FormGroup;
  public totalItems = 0;
  public currentPage = 1;
  public pageSize = 5;
  public countries: Country[] = [];
  public selectedCountryId: number | null = null;
  public roles = ROLES;
  public sortBy: string | null = null;
  public sortDirection: SortDirection = null;

  /**
   * Constructor del componente, inicializa el formulario.
   * @param generalService Servicio general para peticiones HTTP.
   * @param translate Servicio de traducción.
   * @param toastService Servicio para mostrar notificaciones.
   */
  constructor(private generalService: GeneralService, private translate: TranslateService, private toastService: ToastService) {
    this.form = new FormGroup({
      id: new FormControl(null),
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      countryIds: new FormControl([], Validators.required),
      role: new FormControl('USER', Validators.required)
    });
  }

  /**
   * Obtiene lista de usuarios desde el backend con filtros y ordenamiento.
   */
  ngOnInit() {
    this.getData();
    this.getCountries();
  }

  /**
   * Elimina un usuario luego de confirmar con SweetAlert.
   * @param user Usuario a eliminar.
   */
  deleteUser(user: UserExternal) {
    Swal.fire({
      title: this.translate.instant('admin.users.deleteConfirmTitle'),
      text: this.translate.instant('admin.users.deleteConfirmText', { name: user.firstName + ' ' + user.lastName }),
      icon: 'question',
      buttonsStyling: false,
      showCancelButton: true,
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      },
      confirmButtonText: this.translate.instant('admin.users.deleteConfirmYes'),
      cancelButtonText: this.translate.instant('admin.users.deleteConfirmNo')
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.generalService.delete(`/external/users/${user.id}`).then(() => {
          this.getData();
        }).catch((err) => {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('general.warning'),
            text: err.error || 'Error al eliminar el usuario',
            confirmButtonText: "Ok",
            customClass: {
              confirmButton: 'swal2-confirm custom'
            }
          });
          this.isLoading = false;
        });
      }
    })
  }

  /**
   * Muestra el modal para registrar un nuevo usuario.
   */
  openNew() {
    this.modalTitle = this.translate.instant('admin.users.new');
    this.form.reset({ isExternal: false });
    this.form.get('role')?.enable();
    this.showModal = true;
  }

  /**
   * Abre el modal con datos de un usuario para editarlo.
   * @param user Usuario a editar.
   */
  editUser(user: UserExternal) {
    this.modalTitle = this.translate.instant('admin.users.edit');
    this.form.patchValue(user);
    this.form.get('role')?.setValue('USER');
    this.form.get('role')?.disable();
    this.form.get('countryIds')?.setValue(user.countries.map(country => (country.id)));
    this.showModal = true;
  }

  /**
   * Cierra el modal sin guardar cambios.
   */
  closeModal(): void {
    this.showModal = false;
  }

  /**
   * Cambia el estado activo/inactivo de un usuario.
   * @param id ID del usuario.
   */
  toggleActive(id: number) {
    this.generalService.put(`/external/users/toggle-active`, id.toString(), {}).then(() => this.getData());
  }

  /**
   * Guarda los datos del formulario. Crea o actualiza usuario.
   */
  async save() {
    this.isLoading = true;

    if(this.form.value.role === 'ADMIN') {
      this.isLoading = false;
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('admin.users.adminCreationWarningTitle'),
        html: `<p>${this.translate.instant('admin.users.adminCreationWarningText')}</p>`,
        confirmButtonText: 'Ok',
        customClass: {
          confirmButton: 'swal2-confirm custom'
        }
      });
      return;
    }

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

    if (!confirmResult.isConfirmed) return;

    const data = { ...this.form.value };

    const isNew = !data.id;

    const request = isNew ? this.generalService.post<UserExternal, any>('/external/users', data) : this.generalService.put<UserExternal, any>('/external/users', data.id, data);

    request.then((response: any) => {
      if (isNew) {
        Swal.fire({
          icon: 'success',
          title: this.translate.instant('admin.users.createSuccessTitle'),
          html: `
            <p>${this.translate.instant('admin.users.createSuccessText')}</p>
            <p><b>Email:</b> ${response.email}</p>
          `,
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      } else {
        this.toastService.success(this.translate.instant('general.updateSuccess'));
      }

      this.getData();
      this.showModal = false;
    }).catch(err => {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('general.warning'),
        text:  this.translate.instant(err.error.message || 'admin.users.errors.generic_error'),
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
   * Obtiene lista de usuarios desde el backend con filtros y ordenamiento.
   */
  getData() {
    this.isLoading = true;
    const sortParam = this.sortBy ? `&sortBy=${this.sortBy}&sortDir=${this.sortDirection}` : '';
    const searchParam = this.filtro ? `&search=${encodeURIComponent(this.filtro)}` : '';
    const countryParam = this.selectedCountryId ? `&countryId=${this.selectedCountryId}` : '';

    this.generalService.get<any>(`/external/users?${searchParam}${countryParam}${sortParam}`).then(response => {
      this.users = response.items;
      this.totalItems = response.total;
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
   * Obtiene lista de países para el dropdown.
   */
  getCountries() {
    this.generalService.get<Country[]>('/countries/all').then((response: Country[] | undefined) => {
      if (response) this.countries = response;
    }).finally(() => this.isLoading1 = false);
  }

  /**
   * Reinicia la búsqueda y página cuando cambia el input de búsqueda.
   */
  onSearchChange() {
    this.currentPage = 1; // Reiniciar a la primera página
    this.getData();
  }

  /**
   * Calcula las páginas disponibles para la paginación.
   */
  get totalPages(): number[] {
    const pages = Math.ceil(this.totalItems / this.pageSize);
    return Array.from({ length: pages }, (_, i) => i + 1);
  }

  /**
   * Devuelve el nombre de los países del usuario como string separado por comas.
   * @param user Usuario a consultar.
   */
  userCountries(user: UserExternal): string {
    return user.countries?.map(c => c.name).join(', ')
  }

  /**
   * Cambia la página actual.
   * @param page Página a seleccionar.
   */
  changePage(page: number) {
    this.currentPage = page;
    this.getData();
  }

}
