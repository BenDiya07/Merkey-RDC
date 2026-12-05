import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { CATEGORIES, Product, ProductCategory, Testimonial } from '../../core/models/product';
import { ProductService } from '../../core/services/product.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { RevealAnimationDirective } from '../../shared/directives/reveal-animation.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent, RevealAnimationDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private router = inject(Router);
  private productService = inject(ProductService);

  readonly site = SITE;

  categories = CATEGORIES.filter((c) => c.value !== 'all');

  searchInput = '';
  deals = signal<Product[]>([]);
  bestSellers = signal<Product[]>([]);
  newArrivals = signal<Product[]>([]);
  loadError = signal(false);

  popularTags: { label: string; category: ProductCategory }[] = [
    { label: 'Lumière bleue', category: 'lumierebleue' },
    { label: 'Photogrey', category: 'photogrey' },
    { label: 'Lunettes de soleil', category: 'soleil' },
    { label: 'Accessoires', category: 'accessoires' }
  ];

  testimonials: Testimonial[] = [];

  testimonialStars(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  ngOnInit(): void {
    const onError = () => this.loadError.set(true);
    this.productService.getDeals().subscribe({ next: (items) => this.deals.set(items.slice(0, 3)), error: onError });
    this.productService.getBestSellers(4).subscribe({ next: (items) => this.bestSellers.set(items), error: onError });
    this.productService.getNewArrivals().subscribe({ next: (items) => this.newArrivals.set(items.slice(0, 4)), error: onError });
  }

  onSearch(): void {
    const term = this.searchInput.trim();
    this.router.navigate(['/produits'], { queryParams: term ? { q: term } : {} });
  }

  goToCategory(category: string): void {
    this.router.navigate(['/produits'], { queryParams: { cat: category } });
  }
}
