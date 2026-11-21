import { Component, ChangeDetectionStrategy, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideSearch,
  LucideRefreshCw,
  LucideTriangleExclamationPoint,
  LucidePackage,
  LucideArrowRight,
  LucideBoxes,
} from '@lucide/angular';
import { ProductsService } from '../../services/products.service';
import { CategoriesService } from '../../../categories/services/categories.service';
import { Product, MEASUREMENT_UNIT_LABELS, MeasurementUnit } from '../../interfaces/product.interface';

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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products-list.component.html',
})
export class ProductsListComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);

  // Señales de Productos
  readonly products = this.productsService.products;
  readonly totalProducts = this.productsService.totalProducts;
  readonly isLoading = this.productsService.isLoading;
  readonly error = this.productsService.error;
  readonly selectedCategoryId = this.productsService.selectedCategoryId;

  // Señales de Categorías (para los chips de filtrado horizontal)
  readonly categories = this.categoriesService.activeCategories;
  readonly isCategoriesLoading = this.categoriesService.isLoading;

  // Estado local para búsqueda en tiempo real
  readonly searchTerm = signal<string>('');

  // Selector computado reactivo: filtra por término de búsqueda en memoria
  readonly filteredProducts = computed<Product[]>(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.products();

    if (!term) return list;

    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        (p.brand?.toLowerCase().includes(term) ?? false)
    );
  });

  ngOnInit(): void {
    // Si aún no se cargaron las categorías, se cargan para alimentar los chips
    if (this.categoriesService.categories().length === 0) {
      this.categoriesService.loadCategories().subscribe({ error: () => {} });
    }
    this.refresh();
  }

  refresh(): void {
    this.productsService.loadProducts().subscribe({
      error: () => {
        // Error centralizado capturado en this.productsService.error
      },
    });
  }

  onSelectCategory(categoryId: string | null): void {
    this.productsService.setCategoryFilter(categoryId).subscribe({
      error: () => {},
    });
  }

  updateSearch(value: string): void {
    this.searchTerm.set(value);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  getUnitLabel(unit: MeasurementUnit): string {
    return MEASUREMENT_UNIT_LABELS[unit] ?? 'unid.';
  }
}
