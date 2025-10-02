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
  selector: 'app-admin-brands-countries',
  imports: [FontAwesomeModule, RouterModule, TranslateModule, AdminNavComponent, LoaderComponent],
  templateUrl: './admin-brands-countries.component.html',
  styleUrl: './admin-brands-countries.component.scss'
})
export class AdminBrandsCountriesComponent {

  public brand: BrandCountry = {
    brand: {
      id: 0,
      name: "",
      logoUrl: "",
      coverUrl: ""
    },
    countries: []
  };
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
    const countries: any = [];
    this.brand.countries.forEach((element) => {
      if (brandCountryId != element.brandCountryId) {
        countries.push({
          brandCountryId: element.brandCountryId,
          countryName: element.countryName
        });
      }
    });
    localStorage.setItem('countries', JSON.stringify(countries));
    this.router.navigate(['/admin/folders'], { queryParams: { brandCountryId, brandId: this.brandId } });
  }

  getBrands(brandId: string): void {
    this.genrealService.get<BrandCountry>(`/BrandsCountries/${brandId}/countries`).then((response: BrandCountry | undefined) => {
      if (response) this.brand = response;
    }).finally(() => this.isLoading = false);
  }

}
