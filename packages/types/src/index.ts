/**
 * Shared TypeScript types for Digital Coffee Shop
 * Auto-generated from OpenAPI specification
 */

// Re-export all generated types from OpenAPI spec
export * from './api';

// Import specific types for convenience
import type { paths, components } from './api';

// Type helpers for API paths
export type ApiPaths = paths;
export type ApiComponents = components;

// Extract common schema types
export type MenuItem = components['schemas']['MenuItem'];
export type SizeVariant = components['schemas']['SizeVariant'];
export type OrderRequest = components['schemas']['OrderRequest'];
export type OrderResponse = components['schemas']['OrderResponse'];
export type OrderLineItem = components['schemas']['OrderLineItem'];
export type Address = components['schemas']['Address'];
export type ProblemDetails = components['schemas']['ProblemDetails'];
export type OrderStatusUpdateRequest = components['schemas']['OrderStatusUpdateRequest'];

// Extract request/response types for endpoints
export type MenuResponse = paths['/menu']['get']['responses']['200']['content']['application/json'];
export type CreateOrderRequest = paths['/orders']['post']['requestBody']['content']['application/json'];
export type CreateOrderResponse = paths['/orders']['post']['responses']['201']['content']['application/json'];
export type UpdateOrderStatusRequest = paths['/orders/{id}/status']['patch']['requestBody']['content']['application/json'];
export type UpdateOrderStatusResponse = paths['/orders/{id}/status']['patch']['responses']['200']['content']['application/json'];

// Utility types for cart and UI state
export interface CartItem {
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  size?: 'small' | 'medium' | 'large' | 'extra_large';
  priceInPaise: number;
  category: 'beverage' | 'food' | 'pastry';
}

export interface CartState {
  items: CartItem[];
  totalInPaise: number;
  itemCount: number;
  isOpen: boolean;
}

export interface MenuState {
  items: MenuItem[];
  loading: boolean;
  error: ProblemDetails | null;
  category: 'beverage' | 'food' | 'pastry' | null;
}

export interface OrderFormState {
  submitting: boolean;
  submitError: ProblemDetails | null;
  submittedOrderId: string | null;
}
