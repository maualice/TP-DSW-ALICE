import { Category } from '../../categories/interfaces/category.interface';

/**
 * Unidades de medida soportadas
 */
export enum MeasurementUnit {
  UNIT = 'UNIT', // Unidad entera (martillo, taladro, etc.)
  METER = 'METER', // Metros (cable, caño, manguera)
  KG = 'KG', // Kilogramos (arena, cemento)
  LITER = 'LITER', // Litros (pintura, solvente)
  PACK = 'PACK', // Bulto / Pack cerrado (caja de tornillos, bolsa de tarugos)
}

/**
 * Etiquetas legibles y abreviaciones para la interfaz de usuario
 */
export const MEASUREMENT_UNIT_LABELS: Record<MeasurementUnit, string> = {
  [MeasurementUnit.UNIT]: 'unid.',
  [MeasurementUnit.METER]: 'mts.',
  [MeasurementUnit.KG]: 'kg',
  [MeasurementUnit.LITER]: 'lts.',
  [MeasurementUnit.PACK]: 'pack',
};

/**
 * Entidad Producto devuelta por la API
 */
export interface Product {
  id: string;
  sku: string;
  title: string;
  price: number;
  description: string | null;
  slug: string;
  stock: number;
  minStock: number;
  unit: MeasurementUnit;
  specifications: Record<string, string | number> | null;
  brand: string | null;
  tags: string[];
  images: string[];
  category: Category;
  createdAt: string;
  updatedAt: string;
}

/**
 * Respuesta paginada del endpoint GET /api/products
 */
export interface ProductsResponse {
  count: number;
  pages: number;
  products: Product[];
}

/**
 * Criterios de ordenamiento (1:1 con FilterProductsDto / ProductSortBy)
 */
export enum ProductSortBy {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  TITLE_ASC = 'title_asc',
  TITLE_DESC = 'title_desc',
  NEWEST = 'newest',
}

/**
 * Etiquetas en español para el selector de ordenamiento
 */
export const PRODUCT_SORT_LABELS: Record<ProductSortBy, string> = {
  [ProductSortBy.TITLE_ASC]: 'Nombre: A a Z',
  [ProductSortBy.TITLE_DESC]: 'Nombre: Z a A',
  [ProductSortBy.PRICE_ASC]: 'Precio: Menor a Mayor',
  [ProductSortBy.PRICE_DESC]: 'Precio: Mayor a Menor',
  [ProductSortBy.NEWEST]: 'Más recientes',
};

/**
 * Parámetros de consulta (Query Params) soportados por el backend (1:1 con FilterProductsDto)
 */
export interface ProductFilterParams {
  limit?: number;
  offset?: number;
  categoryId?: string | null;
  search?: string;
  brand?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: ProductSortBy;
}

/**
 * DTO para creación de producto
 */
export interface ProductImageDto {
  url: string;
  publicId: string;
}

export interface CreateProductDto {
  title: string;
  price: number;
  categoryId: string;
  description?: string;
  slug?: string;
  stock?: number;
  minStock?: number;
  unit?: MeasurementUnit;
  specifications?: Record<string, string | number>;
  brand?: string;
  tags?: string[];
  images?: ProductImageDto[];
}

export type UpdateProductDto = Partial<CreateProductDto>;
