import { Injectable, inject } from '@angular/core';
import { from, Observable, map } from 'rxjs';
import { SupabaseService } from './supabase.service';

export interface OrderLineInput {
  product_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerCity?: string;
  note?: string;
  promoCode?: string | null;
  items: OrderLineInput[];
}

export interface OrderConfirmation {
  id: string;
  reference: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: string;
}

export interface OrderTrackingItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderTrackingEvent {
  status: string;
  changedAt: string;
}

export interface OrderTracking {
  reference: string;
  status: string;
  customerName: string;
  customerCity: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderTrackingItem[];
  timeline: OrderTrackingEvent[];
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private supabase = inject(SupabaseService);

  /**
   * Crée une commande en ligne via le RPC sécurisé `create_order`.
   * Les totaux et le contrôle de stock sont recalculés côté base de données.
   */
  createOrder(input: CreateOrderInput): Observable<OrderConfirmation> {
    return from(
      this.supabase.client.rpc('create_order', {
        p_customer_name: input.customerName,
        p_customer_phone: input.customerPhone,
        p_customer_city: input.customerCity ?? '',
        p_note: input.note ?? '',
        p_promo_code: input.promoCode ?? '',
        p_items: input.items
      })
    ).pipe(
      map(({ data, error }) => {
        if (error) {
          throw error;
        }
        return data as OrderConfirmation;
      })
    );
  }

  /**
   * Suivi public : la fonction RPC exige la référence ET le téléphone.
   * Elle ne renvoie qu'un sous-ensemble des données de la commande.
   */
  trackOrder(reference: string, phone: string): Observable<OrderTracking> {
    return from(
      this.supabase.client.rpc('get_order_tracking', {
        p_reference: reference.trim(),
        p_phone: phone.trim()
      })
    ).pipe(
      map(({ data, error }) => {
        if (error) {
          throw error;
        }
        return data as OrderTracking;
      })
    );
  }
}
