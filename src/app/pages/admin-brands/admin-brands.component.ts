import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SharedModalComponent } from '../../components/shared-modal/shared-modal.component';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Brand } from '../../models/interfaces/brand';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faPencil, faTrash, faUpload, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { GeneralService } from '../../services/general.service';
import Swal from 'sweetalert2';
import { Country } from '../../models/interfaces/country';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { NgSelectModule } from '@ng-select/ng-select';

/**
 * Componente principal para la gestión de marcas en el panel de administración.
 * Permite crear, editar, listar, eliminar y descargar información de marcas.
 * También gestiona la carga de imágenes y formularios asociados.
 */
@Component({
  selector: 'app-brands',
  imports: [
    RouterModule,
    AdminNavComponent,
    LoaderComponent,
    TranslateModule,
    SharedModalComponent,
    FormsModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    CommonModule,
    NgSelectModule
  ],
  templateUrl: './admin-brands.component.html',
  styleUrl: './admin-brands.component.scss'
})
export class AdminBrandsComponent implements OnInit {

  public isLoading = true;
  public brands: Brand[] = [];
  public countries: Country[] = [];
  public faPencil: IconDefinition = faPencil;
  public faTrash: IconDefinition = faTrash;
  public filtro: string = '';
  public showModal: boolean = false;
  public modalTitle: string = '';
  public currentPage: number = 1;
  public pageSize: number = 5;
  public total: number = 1;
  public apiUrl: string = environment.serverBaseUrl;
  public imageModalVisible: boolean = false;
  public imageModalTitle: string = '';
  public imageModalUrl: string = '';
  public translatedCoverLabel: string = '';
  public imageLoading: boolean = true;
  public logoPreviewUrl: string | null = null;
  public coverPreviewUrl: string | null = null;
  public faUpload: IconDefinition = faUpload;
  public logoImageLoading: boolean = true;
  public coverImageLoading: boolean = true;
  public faExclamationTriangle: IconDefinition = faExclamationTriangle;

  public form = new FormGroup({
    id: new FormControl(''),
    name: new FormControl('', [Validators.required]),
    logoUrl: new FormControl<File | null>(null, [Validators.required]),
    coverUrl: new FormControl<File | null>(null, [Validators.required]),
    countryIds: new FormControl<number[]>([], [Validators.required])
  });

  /**
   * Constructor del componente
   * @param generalService Servicio para realizar peticiones HTTP
   * @param translate Servicio de traducción
   */
  constructor(private generalService: GeneralService, private translate: TranslateService, private router: Router) { }

  /**
   * Hook de inicialización del componente
   */
  ngOnInit() {
    this.translate.get('admin.brands.table.coverUrl').subscribe(value => {
      this.translatedCoverLabel = value;
    });
    this.getData();
    this.getCountries();
  }

  goToBrandCountries(id: number): void {
    this.router.navigate(['/admin/admin-brands-countries'], { queryParams: { brandId: id } });
  }

  /**
   * Muestra un modal con una imagen cargada desde la API
   * @param title Título del modal
   * @param url URL parcial de la imagen
   */
  showImage(title: string, url: string): void {
    const timestamp = new Date().getTime();
    this.imageModalTitle = title;
    this.imageModalUrl = `${this.apiUrl}${url}?t=${timestamp}`;
    this.imageLoading = true;
    this.imageModalVisible = true;
  }

  /**
   * Abre el formulario para crear una nueva marca
   */
  openNew() {
    this.modalTitle = this.translate.instant('admin.brands.new');
    this.form.get('logoUrl')?.setValidators([Validators.required]);
    this.form.get('coverUrl')?.setValidators([Validators.required]);
    this.form.reset();
    this.logoPreviewUrl = null;
    this.coverPreviewUrl = null;
    this.showModal = true;
  }

  /**
   * Abre el formulario para crear una nueva marca
   */
  editBrand(brand: Brand) {
    const timestamp = new Date().getTime();
    this.modalTitle = this.translate.instant('admin.brands.edit');
    this.form.get('logoUrl')?.removeValidators([Validators.required]);
    this.form.get('coverUrl')?.removeValidators([Validators.required]);

    this.form.patchValue({
      id: brand.id.toString(),
      name: brand.name,
      countryIds: brand.countriesIds,
      logoUrl: null,
      coverUrl: null
    });

    this.logoPreviewUrl = `${this.apiUrl}${brand.logoUrl}?t=${timestamp}`;
    this.coverPreviewUrl = `${this.apiUrl}${brand.coverUrl}?t=${timestamp}`;

    this.showModal = true;
  }

  /**
   * Asigna el archivo cargado al campo correspondiente del formulario
   * @param event Evento de cambio del input tipo file
   * @param field Nombre del FormControl que recibirá el archivo
   */
  onFileChange(event: Event, field: 'logoUrl' | 'coverUrl', inputRef?: HTMLInputElement) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      const maxFileSizeMB = 2;
      const maxSizeBytes = maxFileSizeMB * 1024 * 1024;

      if (file.size > maxSizeBytes) {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text: this.translate.instant('admin.brands.modal.fileTooLarge', { max: maxFileSizeMB }),
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });

        if (inputRef) inputRef.value = '';
        this.form.get(field)?.reset();
        return;

      }

      const img = new Image();
      const reader = new FileReader();

      reader.onload = () => {
        img.onload = () => {
          let requiredWidth = field === 'logoUrl' ? 247 : 430;
          let requiredHeight = field === 'logoUrl' ? 247 : 510;

          if (img.width !== requiredWidth || img.height !== requiredHeight) {
            // Adaptar tamaño con canvas
            const canvas = document.createElement('canvas');
            canvas.width = requiredWidth;
            canvas.height = requiredHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, requiredWidth, requiredHeight);
              canvas.toBlob(blob => {
                if (blob) {
                  const adaptedFile = new File([blob], file.name, { type: file.type });
                  this.form.get(field)?.setValue(adaptedFile);
                  this.form.get(field)?.markAsDirty();
                  this.form.get(field)?.markAsTouched();
                  const previewUrl = URL.createObjectURL(blob);
                  if (field === 'logoUrl') this.logoPreviewUrl = previewUrl;
                  else this.coverPreviewUrl = previewUrl;
                }
              }, file.type);
            }
          } else {
            // Imagen con tamaño correcto
            this.form.get(field)?.setValue(file);
            this.form.get(field)?.markAsDirty();
            this.form.get(field)?.markAsTouched();
            const previewUrl = URL.createObjectURL(file);
            if (field === 'logoUrl') this.logoPreviewUrl = previewUrl;
            else this.coverPreviewUrl = previewUrl;
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
    if (inputRef) inputRef.value = '';
  }

  /**
   * Muestra confirmación y elimina una marca
   * @param brand Marca a eliminar
   */
  deleteBrand(brand: Brand) {
    Swal.fire({
      title: this.translate.instant('admin.brands.deleteConfirmTitle'),
      html: `
        <p>${this.translate.instant('admin.brands.deleteConfirmText', { name: brand.name })}</p>
        <p class="text-red-600 font-semibold mt-3">
          ${this.translate.instant('admin.brands.deleteWarningFolders')}
        </p>
        <div class="mt-4 text-center">
          <input type="radio" id="confirmDelete" name="deleteConfirm" value="yes" />
          <label for="confirmDelete">${this.translate.instant('admin.brands.confirmDeleteLabel')}</label>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: this.translate.instant('admin.brands.deleteConfirmYes'),
      cancelButtonText: this.translate.instant('admin.brands.deleteConfirmNo'),
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm custom',
        cancelButton: 'swal2-cancel custom'
      },
      didOpen: () => {
        const confirmButton = Swal.getConfirmButton();
        confirmButton?.setAttribute('disabled', 'true');
        confirmButton?.classList.add('opacity-30');

        const radio = Swal.getPopup()?.querySelector<HTMLInputElement>('#confirmDelete');
        if (radio) {
          radio.addEventListener('change', () => {
            confirmButton?.removeAttribute('disabled');
            confirmButton?.classList.remove('opacity-30');
          });
        }
      },
      preConfirm: () => {
        const radio = Swal.getPopup()?.querySelector<HTMLInputElement>('#confirmDelete');
        if (!radio?.checked) {
          Swal.showValidationMessage(this.translate.instant('admin.brands.mustConfirmDelete'));
          return false;
        }
        return true;
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.generalService.delete(`/brands/${brand.id}`).then(() => {
          this.getData();
        }).catch((err) => {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('general.warning'),
            text: err.error || 'Error al realizar la acción',
            confirmButtonText: "Ok",
            customClass: {
              confirmButton: 'swal2-confirm custom'
            }
          });
        }).finally(() => this.isLoading = false);
      }
    });
  }

  /**
   * Guarda o actualiza una marca utilizando los datos del formulario
   */
  save() {
    this.isLoading = true;
    const data = this.form.value;

    const formData = new FormData();
    formData.append('name', data.name!);
    data.countryIds!.forEach(id => formData.append('countryIds', id.toString()));

    const logoControl = this.form.get('logoUrl');
    const coverControl = this.form.get('coverUrl');

    if (logoControl?.value instanceof File) {
      formData.append('logoUrl', logoControl.value);
    }

    if (coverControl?.value instanceof File) {
      formData.append('coverUrl', coverControl.value);
    }

    if (data.id) {
      this.generalService.putForm<Brand>('/brands', data.id, formData).then(() => {
        this.getData();
        this.showModal = false;
      }).catch((err) => {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text: err.error || 'Error al realizar la acción',
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      }).finally(() => this.isLoading = false);
    } else {
      this.generalService.postForm<Brand>('/brands', formData).then(() => {
        this.getData();
        this.showModal = false;
      }).catch((err) => {
        Swal.fire({
          icon: 'warning',
          title: this.translate.instant('general.warning'),
          text: err.error || 'Error al realizar la acción',
          confirmButtonText: "Ok",
          customClass: {
            confirmButton: 'swal2-confirm custom'
          }
        });
      }).finally(() => this.isLoading = false);
    }
  }

  /**
   * Obtiene las marcas desde la API según la página y filtro actual
   */
  getData() {
    this.isLoading = true;
    this.generalService.get<any>(`/brands?page=${this.currentPage}&pageSize=${this.pageSize}&search=${this.filtro}`).then((response) => {
      if (response) {
        this.brands = response.items;
        this.total = Math.ceil(response.total / this.pageSize);
      }
    }).finally(() => this.isLoading = false);
  }

  /**
   * Reinicia a la primera página y realiza la búsqueda por filtro
   */
  searchBrands() {
    this.currentPage = 1;
    this.getData();
  }

  /**
   * Devuelve un arreglo de números representando las páginas disponibles
   */
  get totalPages(): number[] {
    const pages = Math.ceil(this.total / this.pageSize);
    return Array.from({ length: pages }, (_, i) => i + 1);
  }

  /**
   * Descarga un archivo relacionado con la marca (logo o portada)
   * @param brandId ID de la marca
   * @param type Tipo de archivo ('logo' o 'cover')
   */
  downloadAsset(brandId: number, type: string): void {
    this.isLoading = true;
    fetch(`${environment.serverBaseUrl}/brands/${brandId}/download?type=${type}`)
      .then(async response => {
        const blob = await response.blob();
        const contentDisposition = response.headers.get('Content-Disposition');
        const match = contentDisposition?.match(/filename="?(.+?)"?$/);
        const fileName = match ? match[1] : 'downloaded_file';

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .finally(() => this.isLoading = false);
  }

  /**
   * Obtiene la lista de países disponibles para selección
   */
  getCountries() {
    this.generalService.get<Country[]>('/countries/all').then((response) => {
      if (response) this.countries = response;
    });
  }

  /**
   * Cambia la página actual de la tabla
   * @param page Número de la nueva página
   */
  changePage(page: number) {
    this.currentPage = page;
    this.getData();
  }

}
