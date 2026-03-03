import type { paths } from '@coffee-shop/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Type-safe API client using OpenAPI types
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * Generic fetch wrapper with error handling
   */
  private async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        title: 'Error',
        detail: response.statusText,
      }));
      throw new Error(error.detail || error.title);
    }

    return response.json();
  }

  /**
   * GET /v1/menu - Retrieve menu items
   */
  async getMenu() {
    type Response = paths['/v1/menu']['get']['responses']['200']['content']['application/json'];
    return this.request<Response>('/v1/menu');
  }

  /**
   * POST /v1/orders - Create new order
   */
  async createOrder(
    orderData: paths['/v1/orders']['post']['requestBody']['content']['application/json']
  ) {
    type Response = paths['/v1/orders']['post']['responses']['201']['content']['application/json'];
    return this.request<Response>('/v1/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  /**
   * PATCH /v1/orders/{id}/status - Update order status
   */
  async updateOrderStatus(
    orderId: string,
    statusData: paths['/v1/orders/{id}/status']['patch']['requestBody']['content']['application/json']
  ) {
    type Response = paths['/v1/orders/{id}/status']['patch']['responses']['200']['content']['application/json'];
    return this.request<Response>(`/v1/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
