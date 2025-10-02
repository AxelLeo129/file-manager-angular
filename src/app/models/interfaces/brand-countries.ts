export interface BrandCountry {
  brand: {
    id: number;
    name: string;
    logoUrl: string;
    coverUrl: string;
  };
  countries: {
    brandCountryId: number;
    countryId: number;
    countryName: string;
    countryCode: string;
  }[];
}
