import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { GeneralService } from '../../services/general.service';
import { Brand } from '../../models/interfaces/brand';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoaderComponent } from '../../components/loader/loader.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-brands',
  imports: [HeaderComponent, LoaderComponent, TranslateModule],
  templateUrl: './brands.component.html',
  styleUrl: './brands.component.scss'
})
export class BrandsComponent implements OnInit {

  public brands: any[] = [];
  public apiUrl: string = environment.serverBaseUrl;
  public isLoading: boolean = true;

  constructor(private genrealService: GeneralService, private router: Router) { }

  ngOnInit(): void {
    this.getBrands();
  }

  onBrandClick(brand: Brand) {
    this.router.navigate(['/brands-countries'], { queryParams: { brandId: brand.id } });
  }

  getBrands() {
    const countries = JSON.parse(localStorage.getItem('countryId') ?? '');
    let params = '?';
    countries.forEach((element: any) => {
      params += `countryIds=${element.id}&`;
    });
    this.genrealService.get<Brand[]>(`/brands/by-countries${params}`).then((response: Brand[] | undefined) => {
      if(response) this.brands = response;
    }).finally(() => this.isLoading = false);
  }

}
