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
 * Parámetros de consulta (Query Params) soportados por el backend
 */
export interface ProductFilterParams {
  limit?: number;
  offset?: number;
  categoryId?: string;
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
