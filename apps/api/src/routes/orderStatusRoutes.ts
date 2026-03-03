import { FastifyInstance } from 'fastify';
import { db } from '../db/connection';
import { ApiProblemError } from '../services/OrderService';

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing'],
  preparing: ['ready'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
};

function toOrderResponse(order: any, lineItems: any[]) {
  return {
    orderId: order.id,
    status: order.status,
    customerName: order.customer_name,
    customerEmail: order.customer_email ?? undefined,
    customerPhone: order.customer_phone ?? undefined,
    deliveryAddress: {
      street: order.delivery_street,
      city: order.delivery_city,
      state: order.delivery_state,
      postalCode: order.delivery_postal_code,
    },
    items: lineItems.map((line) => ({
      itemId: line.menu_item_id,
      itemName: line.menu_item_name,
      quantity: line.quantity,
      size: line.size ?? undefined,
      priceInPaise: line.price_in_paise,
      lineTotal: line.line_total,
    })),
    totalPriceInPaise: order.total_price_in_paise,
    createdAt: order.created_at.toISOString(),
  };
}

export async function registerOrderStatusRoutes(fastify: FastifyInstance) {
  fastify.patch('/v1/orders/:id/status', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { status } = request.body as { status: OrderStatus };

      const order = await db('orders').where({ id }).first();
      if (!order) {
        return reply.status(404).send({
          type: 'https://digital-coffee-shop.com/errors/order-not-found',
          title: 'Order Not Found',
          status: 404,
          detail: `Order '${id}' does not exist`,
          instance: request.url,
        });
      }

      const current = order.status as OrderStatus;
      if (!allowedTransitions[current].includes(status)) {
        throw new ApiProblemError({
          statusCode: 400,
          title: 'Invalid Status Transition',
          detail: `Cannot transition order from '${current}' to '${status}'`,
          type: 'https://digital-coffee-shop.com/errors/invalid-status-transition',
        });
      }

      await db('orders').where({ id }).update({ status, updated_at: db.fn.now() });
      const updatedOrder = await db('orders').where({ id }).first();
      const lines = await db('order_line_items').where({ order_id: id }).orderBy('id', 'asc');

      return reply.status(200).send(toOrderResponse(updatedOrder, lines));
    } catch (error) {
      if (error instanceof ApiProblemError) {
        return reply.status(error.statusCode).send({
          type: error.type,
          title: error.title,
          status: error.statusCode,
          detail: error.detail,
          instance: request.url,
        });
      }

      request.log.error({ error }, 'Failed to update order status');
      throw error;
    }
  });
}
