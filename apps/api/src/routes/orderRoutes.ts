import { FastifyInstance } from 'fastify';
import { db } from '../db/connection';
import { CreateOrderInput } from '../models/Order';
import { ApiProblemError, OrderService } from '../services/OrderService';

export async function registerOrderRoutes(fastify: FastifyInstance) {
  const orderService = new OrderService(db);

  fastify.post(
    '/v1/orders',
    {
      schema: {
        body: {
          type: 'object',
          required: ['customerName', 'deliveryAddress', 'items'],
          properties: {
            customerName: { type: 'string', minLength: 1, maxLength: 100 },
            customerEmail: { type: 'string', format: 'email' },
            customerPhone: { type: 'string', pattern: '^\\+91-[6-9]\\d{9}$' },
            deliveryAddress: {
              type: 'object',
              required: ['street', 'city', 'state', 'postalCode'],
              properties: {
                street: { type: 'string', minLength: 1, maxLength: 200 },
                city: { type: 'string', minLength: 1, maxLength: 100 },
                state: { type: 'string', minLength: 1, maxLength: 100 },
                postalCode: { type: 'string', pattern: '^[1-9]\\d{5}$' },
              },
              additionalProperties: false,
            },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['itemId', 'quantity'],
                properties: {
                  itemId: { type: 'string', minLength: 1 },
                  quantity: { type: 'integer', minimum: 1, maximum: 100 },
                  size: { type: 'string', enum: ['small', 'medium', 'large', 'extra_large'] },
                },
                additionalProperties: false,
              },
            },
          },
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
    try {
      const payload = request.body as CreateOrderInput;
      const createdOrder = await orderService.createOrder(payload);
      request.log.info({ orderId: createdOrder.orderId }, 'Order created successfully');
      return reply.status(201).send(createdOrder);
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

      request.log.error({ error }, 'Failed to create order');
      throw error;
    }
    }
  );
}
