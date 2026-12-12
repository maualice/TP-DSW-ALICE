import {
    Component,
    ChangeDetectionStrategy,
    DestroyRef,
    OnInit,
    computed,
    inject,
    signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, EMPTY, filter, map, switchMap, tap } from 'rxjs';
import {
    LucideArrowLeft,
    LucideLayers,
    LucidePackage,
    LucideRefreshCw,
    LucideTag,
    LucideTriangleExclamationPoint,
} from '@lucide/angular';
import { ProductsService } from '../../services/products.service';
import {
    MEASUREMENT_UNIT_LABELS,
    MeasurementUnit,
    Product,
} from '../../interfaces/product.interface';

@Component({
    selector: 'app-product-detail',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        LucideArrowLeft,
        LucideLayers,
        LucidePackage,
        LucideRefreshCw,
        LucideTag,
        LucideTriangleExclamationPoint,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly location = inject(Location);
    private readonly productsService = inject(ProductsService);
    private readonly destroyRef = inject(DestroyRef);

    // Estado reactivo del detalle de producto
    readonly product = signal<Product | null>(null);
    readonly isLoading = signal<boolean>(true);
    readonly error = signal<string | null>(null);
    readonly selectedImageIndex = signal<number>(0);
    readonly brokenImageUrls = signal<Set<string>>(new Set());

    // Imagen principal activa según el índice seleccionado
    readonly activeImageUrl = computed<string | null>(() => {
        const images = this.product()?.images;
        if (!images || images.length === 0) return null;
        const index = this.selectedImageIndex();
        return images[index] ?? images[0];
    });

    // Especificaciones técnicas (JSONB) convertidas a pares [clave, valor] legibles
    readonly specificationEntries = computed<[string, string | number][]>(() => {
        const specs = this.product()?.specifications;
        if (!specs) return [];
        return Object.entries(specs);
    });

    ngOnInit(): void {
        this.route.paramMap
            .pipe(
                map((params) => params.get('term')),
                filter((term): term is string => !!term),
                tap(() => {
                    this.isLoading.set(true);
                    this.error.set(null);
                    this.selectedImageIndex.set(0);
                    this.brokenImageUrls.set(new Set());
                }),
                switchMap((term) =>
                    this.productsService.getProductByTerm(term).pipe(
                        catchError((err: Error) => {
                            this.product.set(null);
                            this.error.set(err.message);
                            this.isLoading.set(false);
                            return EMPTY;
                        })
                    )
                ),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe((loadedProduct) => {
                this.product.set(loadedProduct);
                this.isLoading.set(false);
            });
    }

    goBack(): void {
        const navId = (window.history.state as { navigationId?: number } | null)?.navigationId ?? 0;
        if (navId > 1) {
            this.location.back();
        } else {
            this.router.navigate(['/products']);
        }
    }

    retry(): void {
        const term = this.route.snapshot.paramMap.get('term');
        if (!term) return;

        this.isLoading.set(true);
        this.error.set(null);

        this.productsService.getProductByTerm(term).subscribe({
            next: (loadedProduct) => {
                this.product.set(loadedProduct);
                this.isLoading.set(false);
            },
            error: (err: Error) => {
                this.product.set(null);
                this.error.set(err.message);
                this.isLoading.set(false);
            },
        });
    }

    selectImage(index: number): void {
        this.selectedImageIndex.set(index);
    }

    onImageError(url: string): void {
        this.brokenImageUrls.update((set) => {
            const next = new Set(set);
            next.add(url);
            return next;
        });
    }

    formatSpecKey(key: string): string {
        return key.replace(/_/g, ' ');
    }

    getUnitLabel(unit: MeasurementUnit): string {
        return MEASUREMENT_UNIT_LABELS[unit] ?? 'unid.';
    }
}
