import { Component } from "@angular/core";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { TranslateModule } from "@ngx-translate/core";
import { environment } from "../../../environments/environment";
import { GeneralService } from "../../services/general.service";
import { BrandCountry } from "../../models/interfaces/brand-countries";
import { AdminNavComponent } from "../../components/admin-nav/admin-nav.component";
import { LoaderComponent } from "../../components/loader/loader.component";

@Component({
  selector: 'app-brands-countries',
  imports: [FontAwesomeModule, RouterModule, TranslateModule, AdminNavComponent, LoaderComponent],
  templateUrl: './brands-countries.component.html',
  styleUrl: './brands-countries.component.scss'
})
export class BrandsCountriesComponent {

  public brandCountries: any = [];
  public apiUrl: string = environment.serverBaseUrl;
  public isLoading: boolean = true;
  private brandId: string = "";

  constructor(private route: ActivatedRoute, private genrealService: GeneralService, private router: Router) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.brandId = params['brandId'];
      if (this.brandId) {
        this.getBrands(this.brandId);
      }
    });
  }

  onBrandClick(brandCountryId: number): void {
    this.router.navigate(['/brand', brandCountryId]);
  }

  getBrands(brandId: string): void {
    const countries = JSON.parse(localStorage.getItem('countryId') ?? '');
    let params = '&';
    countries.forEach((element: any) => {
      params += `countryIds=${element.id}&`;
    });
    this.genrealService.get<BrandCountry>(`/brands/brand-countries?brandId=${brandId}${params}`).then((response: any | undefined) => {
      if (response) this.brandCountries = response;
    }).finally(() => this.isLoading = false);
  }

}
