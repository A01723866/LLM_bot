/**
 * Tipos para el agente de búsqueda de productos
 */

export interface ProductSearchParams {
  searchTerm?: string;
  categoryName?: string;
  minPrice?: number;
  maxPrice?: number;
  supplierId?: number;
  inStock?: boolean;
  limit?: number;
}

export interface ProductResult {
  id: number;
  nombre: string;
  descripcion: string | null;
  sku: string;
  precio: string;
  stock: number;
  unidad: string;
  tamañoPaquete: number | null;
  proveedor: string;
  categoria: string;
  imagen: string | null;
}

export interface ProductSearchResponse {
  total: number;
  productos: ProductResult[];
}

export interface SupabaseProduct {
  id: number;
  name: string;
  description: string | null;
  sku: string;
  price_current: number;
  currency: string;
  stock: number;
  uom_code: string;
  package_size: number | null;
  main_image_url: string | null;
  is_active: boolean;
  supplier?: {
    id: number;
    org?: {
      name: string;
      description: string | null;
    };
  };
  parent_product?: {
    name: string;
    description: string | null;
    categorie?: {
      name: string;
      description: string | null;
    };
  };
}
