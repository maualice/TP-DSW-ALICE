import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Product,
  ProductsResponse,
  ProductFilterParams,
  ProductSortBy,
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

  // Filtros activos sincronizados con FilterProductsDto de NestJS
  private readonly _selectedCategoryId = signal<string | null>(null);
  private readonly _search = signal<string>('');
  private readonly _brand = signal<string | null>(null);
  private readonly _minPrice = signal<number | null>(null);
  private readonly _maxPrice = signal<number | null>(null);
  private readonly _selectedSort = signal<ProductSortBy>(ProductSortBy.TITLE_ASC);
  private readonly _limit = signal<number>(12);
  private readonly _offset = signal<number>(0);

  // Señales públicas de solo lectura
  readonly products = this._products.asReadonly();
  readonly totalProducts = this._totalProducts.asReadonly();
  readonly totalPages = this._totalPages.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly selectedCategoryId = this._selectedCategoryId.asReadonly();
  readonly search = this._search.asReadonly();
  readonly brand = this._brand.asReadonly();
  readonly minPrice = this._minPrice.asReadonly();
  readonly maxPrice = this._maxPrice.asReadonly();
  readonly selectedSort = this._selectedSort.asReadonly();
  readonly limit = this._limit.asReadonly();
  readonly offset = this._offset.asReadonly();

  // Selector computado para la página activa actual (1-based)
  readonly currentPage = computed(() =>
    this._limit() > 0 ? Math.floor(this._offset() / this._limit()) + 1 : 1
  );

  // Selector computado: indica si hay algún filtro no por defecto activo
  readonly hasActiveFilters = computed(
    () =>
      this._selectedCategoryId() !== null ||
      this._search().trim().length > 0 ||
      this._brand() !== null ||
      this._minPrice() !== null ||
      this._maxPrice() !== null ||
      this._selectedSort() !== ProductSortBy.TITLE_ASC
  );

  /**
   * Carga los productos con soporte para todos los filtros, paginación y ordenamiento
   */
  loadProducts(params?: ProductFilterParams): Observable<ProductsResponse> {
    this._isLoading.set(true);
    this._error.set(null);

    const limit = params?.limit ?? this._limit();
    const offset = params?.offset ?? this._offset();
    const categoryId =
      params?.categoryId !== undefined
        ? params.categoryId
        : this._selectedCategoryId();
    const search =
      params?.search !== undefined ? params.search : this._search();
    const brand = params?.brand !== undefined ? params.brand : this._brand();
    const minPrice =
      params && 'minPrice' in params ? params.minPrice : this._minPrice();
    const maxPrice =
      params && 'maxPrice' in params ? params.maxPrice : this._maxPrice();
    const sort =
      params?.sort !== undefined ? params.sort : this._selectedSort();

    let httpParams = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    if (categoryId) {
      httpParams = httpParams.set('categoryId', categoryId);
    }
    if (search && search.trim()) {
      httpParams = httpParams.set('search', search.trim());
    }
    if (brand && brand.trim()) {
      httpParams = httpParams.set('brand', brand.trim());
    }
    if (minPrice !== null && minPrice !== undefined) {
      httpParams = httpParams.set('minPrice', minPrice.toString());
    }
    if (maxPrice !== null && maxPrice !== undefined) {
      httpParams = httpParams.set('maxPrice', maxPrice.toString());
    }
    if (sort) {
      httpParams = httpParams.set('sort', sort);
    }

    return this.http.get<ProductsResponse>(this.baseUrl, { params: httpParams }).pipe(
      tap({
        next: (response) => {
          this._products.set(response.products);
          this._totalProducts.set(response.count);
          this._totalPages.set(response.pages);
          this._limit.set(limit);
          this._offset.set(offset);
          this._selectedCategoryId.set(categoryId || null);
          this._search.set(search ?? '');
          this._brand.set(brand ?? null);
          this._minPrice.set(minPrice ?? null);
          this._maxPrice.set(maxPrice ?? null);
          this._selectedSort.set(sort ?? ProductSortBy.TITLE_ASC);
          this._isLoading.set(false);
        },
        error: (err: Error) => {
          this._error.set(err.message);
          this._isLoading.set(false);
        },
      })
    );
  }

  /**
   * Cambia la página activa
   */
  setPage(page: number): Observable<ProductsResponse> {
    const newOffset = Math.max(0, (page - 1) * this._limit());
    return this.loadProducts({ offset: newOffset });
  }

  /**
   * Cambia la categoría seleccionada y resetea a página 1
   */
  setCategoryFilter(categoryId: string | null): Observable<ProductsResponse> {
    return this.loadProducts({
      offset: 0,
      categoryId,
    });
  }

  /**
   * Cambia el criterio de ordenamiento y resetea a página 1
   */
  setSort(sort: ProductSortBy): Observable<ProductsResponse> {
    return this.loadProducts({
      offset: 0,
      sort,
    });
  }

  /**
   * Aplica término de búsqueda libre en el backend y resetea a página 1
   */
  setSearch(search: string): Observable<ProductsResponse> {
    return this.loadProducts({
      offset: 0,
      search,
    });
  }

  /**
   * Aplica rango de precios y resetea a página 1
   */
  setPriceRange(minPrice: number | null, maxPrice: number | null): Observable<ProductsResponse> {
    return this.loadProducts({
      offset: 0,
      minPrice: minPrice ?? null,
      maxPrice: maxPrice ?? null,
    });
  }

  /**
   * Limpia todos los filtros y restablece orden por defecto
   */
  clearAllFilters(): Observable<ProductsResponse> {
    return this.loadProducts({
      offset: 0,
      categoryId: null,
      search: '',
      brand: null,
      minPrice: null,
      maxPrice: null,
      sort: ProductSortBy.TITLE_ASC,
    });
  }

  /**
   * Obtiene un producto por UUID, Slug o SKU (endpoint público)
   */
  getProductByTerm(term: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${term}`);
  }

  /**
   * Métodos CRUD Administrativos (requieren JWT con rol admin en el backend)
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
