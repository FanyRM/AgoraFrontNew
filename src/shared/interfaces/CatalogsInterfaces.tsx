export interface CatalogDTO {
  id: string;
  name: string;
  values: string[];
  noValues?: number;
}

export interface CatalogRequest {
  name: string;
  values: string[];
}

export interface UpdateCatalogValuesRequest {
  values: string[];
}
