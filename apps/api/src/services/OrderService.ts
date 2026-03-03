import { Knex } from 'knex';
import { CreateOrderInput, OrderResponse } from '../models/Order';

const INDIAN_PHONE_REGEX = /^\+91-[6-9]\d{9}$/;
const INDIAN_POSTAL_CODE_REGEX = /^[1-9]\d{5}$/;

type BeverageSize = 'small' | 'medium' | 'large' | 'extra_large';

interface ApiErrorOptions {
  statusCode: number;
  title: string;
  detail: string;
  type?: string;
}

export class ApiProblemError extends Error {
  statusCode: number;
  title: string;
  detail: string;
  type: string;

  constructor({ statusCode, title, detail, type }: ApiErrorOptions) {
    super(detail);
    this.statusCode = statusCode;
    this.title = title;
    this.detail = detail;
    this.type = type || 'https://digital-coffee-shop.com/errors/validation-error';
  }
}

export class OrderService {
  constructor(private db: Knex) {}

  async createOrder(input: CreateOrderInput): Promise<OrderResponse> {
    this.validateOrderInput(input);

    return this.db.transaction(async (trx) => {
      const lineItems: Array<{
        itemId: string;
        itemName: string;
        quantity: number;
        size?: BeverageSize;
        priceInPaise: number;
        lineTotal: number;
      }> = [];

      for (const item of input.items) {
        const menuItem = await trx('menu_items').where({ id: item.itemId }).forUpdate().first();

        if (!menuItem) {
          throw new ApiProblemError({
            statusCode: 400,
            title: 'Invalid Item',
            detail: `Item '${item.itemId}' does not exist in the menu`,
            type: 'https://digital-coffee-shop.com/errors/invalid-item',
          });
        }

        const isBeverage = menuItem.category === 'beverage';
        let priceInPaise: number;

        if (isBeverage) {
          if (!item.size) {
            throw new ApiProblemError({
              statusCode: 400,
              title: 'Size Selection Required',
              detail: `Item '${item.itemId}' (${menuItem.name}) is a beverage and requires a size selection`,
              type: 'https://digital-coffee-shop.com/errors/missing-size',
            });
          }

          const variant = await trx('size_variants')
            .where({ menu_item_id: item.itemId, size: item.size })
            .forUpdate()
            .first();

          if (!variant) {
            throw new ApiProblemError({
              statusCode: 400,
              title: 'Invalid Size',
              detail: `Size '${item.size}' is not valid for item '${item.itemId}' (${menuItem.name})`,
              type: 'https://digital-coffee-shop.com/errors/invalid-size',
            });
          }

          if (variant.stock_quantity < item.quantity) {
            throw new ApiProblemError({
              statusCode: 409,
              title: 'Insufficient Stock',
              detail: `Requested quantity exceeds available stock for item '${item.itemId}' size '${item.size}'`,
              type: 'https://digital-coffee-shop.com/errors/insufficient-stock',
            });
          }

          await trx('size_variants').where({ id: variant.id }).decrement('stock_quantity', item.quantity);
          priceInPaise = variant.price_in_paise;
        } else {
          if (menuItem.stock_quantity < item.quantity) {
            throw new ApiProblemError({
              statusCode: 409,
              title: 'Insufficient Stock',
              detail: `Requested quantity exceeds available stock for item '${item.itemId}'`,
              type: 'https://digital-coffee-shop.com/errors/insufficient-stock',
            });
          }

          await trx('menu_items').where({ id: item.itemId }).decrement('stock_quantity', item.quantity);
          priceInPaise = menuItem.price_in_paise;
        }

        const lineTotal = priceInPaise * item.quantity;
        lineItems.push({
          itemId: item.itemId,
          itemName: menuItem.name,
          quantity: item.quantity,
          size: item.size,
          priceInPaise,
          lineTotal,
        });
      }

      const totalPriceInPaise = lineItems.reduce((sum, line) => sum + line.lineTotal, 0);
      const orderId = await this.generateOrderId(trx);

      await trx('orders').insert({
        id: orderId,
        status: 'pending',
        customer_name: input.customerName,
        customer_email: input.customerEmail ?? null,
        customer_phone: input.customerPhone ?? null,
        delivery_street: input.deliveryAddress.street,
        delivery_city: input.deliveryAddress.city,
        delivery_state: input.deliveryAddress.state,
        delivery_postal_code: input.deliveryAddress.postalCode,
        total_price_in_paise: totalPriceInPaise,
      });

      await trx('order_line_items').insert(
        lineItems.map((line) => ({
          order_id: orderId,
          menu_item_id: line.itemId,
          menu_item_name: line.itemName,
          quantity: line.quantity,
          size: line.size ?? null,
          price_in_paise: line.priceInPaise,
          line_total: line.lineTotal,
        }))
      );

      return {
        orderId,
        status: 'pending',
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        deliveryAddress: input.deliveryAddress,
        items: lineItems,
        totalPriceInPaise,
        createdAt: new Date().toISOString(),
      };
    });
  }

  private validateOrderInput(input: CreateOrderInput): void {
    if (!input.customerName?.trim()) {
      throw new ApiProblemError({
        statusCode: 400,
        title: 'Validation Error',
        detail: 'Customer name is required',
      });
    }

    if (!input.customerEmail && !input.customerPhone) {
      throw new ApiProblemError({
        statusCode: 400,
        title: 'Validation Error',
        detail: 'At least one contact method (email or phone) is required',
      });
    }

    if (input.customerPhone && !INDIAN_PHONE_REGEX.test(input.customerPhone)) {
      throw new ApiProblemError({
        statusCode: 400,
        title: 'Validation Error',
        detail: 'Customer phone must be in format +91-XXXXXXXXXX',
      });
    }

    if (!INDIAN_POSTAL_CODE_REGEX.test(input.deliveryAddress.postalCode)) {
      throw new ApiProblemError({
        statusCode: 400,
        title: 'Validation Error',
        detail: 'Delivery postal code must be a valid 6-digit Indian postal code',
      });
    }

    if (!Array.isArray(input.items) || input.items.length === 0) {
      throw new ApiProblemError({
        statusCode: 400,
        title: 'Validation Error',
        detail: 'Order must contain at least one item',
      });
    }

    for (const item of input.items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new ApiProblemError({
          statusCode: 400,
          title: 'Invalid Quantity',
          detail: `Quantity must be a positive integer. Received: ${item.quantity}`,
          type: 'https://digital-coffee-shop.com/errors/invalid-quantity',
        });
      }

      if (item.quantity > 100) {
        throw new ApiProblemError({
          statusCode: 400,
          title: 'Invalid Quantity',
          detail: 'Maximum quantity per line item is 100',
          type: 'https://digital-coffee-shop.com/errors/invalid-quantity',
        });
      }
    }
  }

  private async generateOrderId(trx: Knex.Transaction): Promise<string> {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `order-${today}-`;

    const countResult = await trx('orders')
      .where('id', 'like', `${prefix}%`)
      .count<{ count: string }[]>({ count: '*' })
      .first();

    const sequence = String(Number(countResult?.count ?? 0) + 1).padStart(3, '0');
    return `${prefix}${sequence}`;
  }
}
