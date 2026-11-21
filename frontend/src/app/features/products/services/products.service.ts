import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Product,
  ProductsResponse,
  ProductFilterParams,
  CreateProductDto,
  UpdateProductDto,
} from '../interfaces/product.interface';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.baseUrl}/products`;

  // Estado interno manejado con Signals
  private readonly _products = signal<Product[]>([]);
  private readonly _totalProducts = signal<number>(0);
  private readonly _totalPages = signal<number>(0);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  // Filtros activos
  private readonly _selectedCategoryId = signal<string | null>(null);
  private readonly _limit = signal<number>(12);
  private readonly _offset = signal<number>(0);

  // Señales públicas de solo lectura
  readonly products = this._products.asReadonly();
  readonly totalProducts = this._totalProducts.asReadonly();
  readonly totalPages = this._totalPages.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly selectedCategoryId = this._selectedCategoryId.asReadonly();

  /**
   * Carga los productos con soporte para paginación y filtro por categoría
   */
  loadProducts(params?: ProductFilterParams): Observable<ProductsResponse> {
    this._isLoading.set(true);
    this._error.set(null);

    const limit = params?.limit ?? this._limit();
    const offset = params?.offset ?? this._offset();
    const categoryId = params?.categoryId !== undefined ? params.categoryId : this._selectedCategoryId();

    let httpParams = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    if (categoryId) {
      httpParams = httpParams.set('categoryId', categoryId);
    }

    return this.http.get<ProductsResponse>(this.baseUrl, { params: httpParams }).pipe(
      tap({
        next: (response) => {
          this._products.set(response.products);
          this._totalProducts.set(response.count);
          this._totalPages.set(response.pages);
          this._limit.set(limit);
          this._offset.set(offset);
          this._isLoading.set(false);
        },
        error: (err: Error) => {
          // El errorInterceptor ya tradujo el error a un mensaje legible
          this._error.set(err.message);
          this._isLoading.set(false);
        },
      })
    );
  }

  /**
   * Cambia la categoría seleccionada y recarga los productos automáticamente
   */
  setCategoryFilter(categoryId: string | null): Observable<ProductsResponse> {
    this._selectedCategoryId.set(categoryId);
    this._offset.set(0);
    return this.loadProducts({
      limit: this._limit(),
      offset: 0,
      categoryId: categoryId ?? undefined,
    });
  }

  /**
   * Obtiene un producto por UUID, Slug o SKU
   */
  getProductByTerm(term: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${term}`);
  }

  /**
   * Métodos CRUD Administrativos
   */
  createProduct(dto: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, dto).pipe(
      tap((newProduct) => {
        this._products.update((list) => [newProduct, ...list]);
        this._totalProducts.update((c) => c + 1);
      })
    );
  }

  updateProduct(id: string, dto: UpdateProductDto): Observable<Product> {
    return this.http.patch<Product>(`${this.baseUrl}/${id}`, dto).pipe(
      tap((updated) => {
        this._products.update((list) =>
          list.map((p) => (p.id === id ? { ...p, ...updated } : p))
        );
      })
    );
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        this._products.update((list) => list.filter((p) => p.id !== id));
        this._totalProducts.update((c) => c - 1);
      })
    );
  }
}
