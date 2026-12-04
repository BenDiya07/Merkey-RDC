import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';

interface NavLink {
  label: string;
  path: string;
  exact?: boolean;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnDestroy {
  mobileMenuOpen = false;
  mobileCategoriesOpen = false;
  scrolled = false;
  searchTerm = '';
  categoryDropdownOpen = false;

  private router = inject(Router);
  readonly cartService = inject(CartService);
  readonly wishlistService = inject(WishlistService);
  readonly site = SITE;

  navLinks: NavLink[] = [
    { label: 'Accueil', path: '/', exact: true },
    { label: 'Boutique', path: '/produits' },
    { label: 'À propos', path: '/a-propos' },
    { label: 'Contact', path: '/contact' },
    { label: 'Suivi commande', path: '/suivi' }
  ];

  categories = [
    { label: 'Lumière bleue', path: '/produits', category: 'lumierebleue' },
    { label: 'Photogrey', path: '/produits', category: 'photogrey' },
    { label: 'Lunettes de soleil', path: '/produits', category: 'soleil' },
    { label: 'Accessoires', path: '/produits', category: 'accessoires' }
  ];

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    this.scrolled = window.scrollY > 10;
  }

  @HostListener('window:resize', [])
  onWindowResize(): void {
    if (window.innerWidth > 900) {
      this.closeMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    this.mobileCategoriesOpen = false;
    this.updateBodyScrollLock();
  }

  closeMenu(): void {
    this.mobileMenuOpen = false;
    this.mobileCategoriesOpen = false;
    this.categoryDropdownOpen = false;
    this.updateBodyScrollLock();
  }

  private updateBodyScrollLock(): void {
    document.body.style.overflow = this.mobileMenuOpen ? 'hidden' : '';
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  toggleCategoryDropdown(): void {
    this.categoryDropdownOpen = !this.categoryDropdownOpen;
  }

  onSearch(): void {
    const term = this.searchTerm.trim();
    this.router.navigate(['/produits'], {
      queryParams: term ? { q: term } : {}
    });
    this.closeMenu();
  }

  goToCategory(category: string): void {
    this.router.navigate(['/produits'], { queryParams: { cat: category } });
    this.closeMenu();
  }
}