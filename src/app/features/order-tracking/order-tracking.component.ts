import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { SITE, whatsappLink } from '../../core/config/site.config';
import { OrderService, OrderTracking } from '../../core/services/order.service';

interface StatusStep {
  key: string;
  label: string;
}

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-tracking.component.html',
  styleUrl: './order-tracking.component.css'
})
export class OrderTrackingComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  readonly site = SITE;

  reference = '';
  phone = '';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly tracking = signal<OrderTracking | null>(null);

  readonly statuses: StatusStep[] = [
    { key: 'pending', label: 'En attente' },
    { key: 'confirmed', label: 'Confirmée' },
    { key: 'preparing', label: 'En préparation' },
    { key: 'shipped', label: 'Expédiée' },
    { key: 'delivered', label: 'Livrée' }
  ];

  readonly statusLabels: Record<string, string> = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    const ref = this.route.snapshot.queryParamMap.get('ref') ?? '';
    const phone = this.route.snapshot.queryParamMap.get('phone') ?? '';
    if (ref && phone) {
      this.reference = ref;
      this.phone = phone;
      this.submit();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  submit(): void {
    this.error.set('');
    this.tracking.set(null);

    if (!this.reference.trim()) {
      this.error.set('Saisissez la référence de votre commande.');
      return;
    }
    if (this.phone.replace(/\D/g, '').length < 9) {
      this.error.set('Saisissez le numéro de téléphone utilisé lors de la commande.');
      return;
    }

    this.loading.set(true);
    this.orderService
      .trackOrder(this.reference, this.phone)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (order) => {
          this.loading.set(false);
          this.tracking.set(order);
        },
        error: (error) => {
          this.loading.set(false);
          this.error.set(
            error?.message ?? 'Commande introuvable. Vérifiez la référence et le téléphone.'
          );
        }
      });
  }

  statusIndex(status: string): number {
    return this.statuses.findIndex((step) => step.key === status);
  }

  isDone(index: number): boolean {
    const order = this.tracking();
    if (!order || order.status === 'cancelled') return false;
    return index <= this.statusIndex(order.status);
  }

  isCurrent(status: string): boolean {
    return this.tracking()?.status === status;
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  whatsappSupport(): string {
    const order = this.tracking();
    return whatsappLink(
      order
        ? `Bonjour Merkey, je souhaite avoir des nouvelles de ma commande ${order.reference}.`
        : 'Bonjour Merkey, je souhaite suivre ma commande.'
    );
  }
}
