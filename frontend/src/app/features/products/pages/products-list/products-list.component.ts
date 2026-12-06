import {
  Component,
  ChangeDetectionStrategy,
  inject,
  OnInit,
  signal,
  computed,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import {
  LucideSearch,
  LucideRefreshCw,
  LucideTriangleExclamationPoint,
  LucidePackage,
  LucideArrowRight,
  LucideBoxes,
  LucideSlidersHorizontal,
  LucideX,
  LucideLayers,
  LucideChevronLeft,
  LucideChevronRight,
  LucideCheck,
  LucideRotateCcw,
  LucideDollarSign,
} from '@lucide/angular';
import { ProductsService } from '../../services/products.service';
import { CategoriesService } from '../../../categories/services/categories.service';
import {
  MEASUREMENT_UNIT_LABELS,
  MeasurementUnit,
  ProductSortBy,
  PRODUCT_SORT_LABELS,
} from '../../interfaces/product.interface';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideSearch,
    LucideRefreshCw,
    LucideTriangleExclamationPoint,
    LucidePackage,
    LucideArrowRight,
    LucideBoxes,
    LucideSlidersHorizontal,
    LucideX,
    LucideLayers,
    LucideChevronLeft,
    LucideChevronRight,
    LucideCheck,
    LucideRotateCcw,
    LucideDollarSign,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products-list.component.html',
})
export class ProductsListComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly destroyRef = inject(DestroyRef);

  // Subject para emitir búsqueda con debounce reactivo en tiempo real
  private readonly searchSubject = new Subject<string>();

  // Constantes de ordenamiento expuestas al template
  readonly ProductSortBy = ProductSortBy;
  readonly sortLabels = PRODUCT_SORT_LABELS;
  readonly sortOptions: ProductSortBy[] = [
    ProductSortBy.TITLE_ASC,
    ProductSortBy.TITLE_DESC,
    ProductSortBy.PRICE_ASC,
    ProductSortBy.PRICE_DESC,
    ProductSortBy.NEWEST,
  ];

  // Señales de Productos consumidas del servicio
  readonly products = this.productsService.products;
  readonly totalProducts = this.productsService.totalProducts;
  readonly totalPages = this.productsService.totalPages;
  readonly currentPage = this.productsService.currentPage;
  readonly limit = this.productsService.limit;
  readonly isLoading = this.productsService.isLoading;
  readonly error = this.productsService.error;
  readonly selectedCategoryId = this.productsService.selectedCategoryId;
  readonly selectedSort = this.productsService.selectedSort;
  readonly hasActiveFilters = this.productsService.hasActiveFilters;

  // Señales de Categorías para el Sidebar lateral
  readonly categories = this.categoriesService.activeCategories;
  readonly isCategoriesLoading = this.categoriesService.isLoading;

  // Estado local para los controles de formulario
  readonly searchInput = signal<string>('');
  readonly minPriceInput = signal<number | null>(null);
  readonly maxPriceInput = signal<number | null>(null);
  readonly isMobileFiltersOpen = signal<boolean>(false);

  // Set de IDs de productos cuyas imágenes fallaron al cargar (404/broken)
  readonly brokenImages = signal<Set<string>>(new Set());

  // Selector computado de páginas para la paginación interactiva
  readonly pagesArray = computed<number[]>(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  // Math expuesto para el cálculo de rangos en el template
  readonly Math = Math;

  ngOnInit(): void {
    // Si las categorías aún no están en memoria, las carga para el Sidebar lateral
    if (this.categoriesService.categories().length === 0) {
      this.categoriesService.loadCategories().subscribe({ error: () => { } });
    }

    // Configurar búsqueda reactiva en vivo con debounce de 350ms y switchMap cancelable
    this.searchSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap((term) => this.productsService.setSearch(term)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({ error: () => { } });

    this.refresh();
  }

  refresh(): void {
    this.productsService.loadProducts().subscribe({
      error: () => { },
    });
  }

  // Búsqueda libre en tiempo real
  onSearchChange(value: string): void {
    this.searchInput.set(value);
    this.searchSubject.next(value);
  }

  submitSearch(): void {
    this.productsService.setSearch(this.searchInput()).subscribe({
      error: () => { },
    });
  }

  clearSearch(): void {
    this.searchInput.set('');
    this.searchSubject.next('');
    this.productsService.setSearch('').subscribe({
      error: () => { },
    });
  }

  // Filtro de categorías
  onSelectCategory(categoryId: string | null): void {
    this.productsService.setCategoryFilter(categoryId).subscribe({
      error: () => { },
    });
    this.closeMobileFilters();
  }

  // Criterio de ordenamiento
  onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.productsService.setSort(select.value as ProductSortBy).subscribe({
      error: () => { },
    });
  }

  // Rango de precios
  preventNegativeInput(event: KeyboardEvent): void {
    if (['-', '+', 'e', 'E'].includes(event.key)) {
      event.preventDefault();
    }
  }

  private sanitizePrice(value: number | null): number | null {
    return value !== null && value < 0 ? 0 : value;
  }

  applyPriceRange(): void {
    const min = this.sanitizePrice(this.minPriceInput());
    const max = this.sanitizePrice(this.maxPriceInput());

    this.minPriceInput.set(min);
    this.maxPriceInput.set(max);

    this.productsService.setPriceRange(min, max).subscribe({
      error: () => { },
    });
    this.closeMobileFilters();
  }

  clearPriceRange(): void {
    this.minPriceInput.set(null);
    this.maxPriceInput.set(null);
    this.productsService.setPriceRange(null, null).subscribe({
      error: () => { },
    });
  }

  // Reset general
  resetAllFilters(): void {
    this.searchInput.set('');
    this.minPriceInput.set(null);
    this.maxPriceInput.set(null);
    this.productsService.clearAllFilters().subscribe({
      error: () => { },
    });
    this.closeMobileFilters();
  }

  // Paginación
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.productsService.setPage(page).subscribe({
        error: () => { },
      });
      // Scroll suave hacia la cabecera del catálogo
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  // Control de errores de imagen
  onImageError(productId: string): void {
    this.brokenImages.update((set) => {
      const next = new Set(set);
      next.add(productId);
      return next;
    });
  }

  // Menú móvil
  toggleMobileFilters(): void {
    this.isMobileFiltersOpen.update((open) => !open);
  }

  closeMobileFilters(): void {
    this.isMobileFiltersOpen.set(false);
  }

  getUnitLabel(unit: MeasurementUnit): string {
    return MEASUREMENT_UNIT_LABELS[unit] ?? 'unid.';
  }
}
