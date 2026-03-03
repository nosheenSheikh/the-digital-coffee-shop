import { FastifyInstance } from 'fastify';
import { MenuService } from '../services/MenuService';
import { db } from '../db/connection';

/**
 * Register menu routes
 * 
 * @param fastify - Fastify instance
 */
export async function registerMenuRoutes(fastify: FastifyInstance) {
  const menuService = new MenuService(db);

  /**
   * GET /v1/menu - Retrieve menu items
   * 
   * Query parameters:
   *   - category: Optional filter by beverage/food/pastry
   */
  fastify.get('/v1/menu', async (request, reply) => {
    const { category } = request.query as { category?: string };

    // Validate category if provided
    const validCategories = ['beverage', 'food', 'pastry'];
    if (category && !validCategories.includes(category)) {
      return reply.status(400).send({
        type: 'https://digital-coffee-shop.com/errors/validation-error',
        title: 'Invalid category parameter',
        status: 400,
        detail: `Category must be one of: ${validCategories.join(', ')}`,
        instance: request.url,
      });
    }

    try {
      const result = await menuService.getMenu(
        category ? { category: category as 'beverage' | 'food' | 'pastry' } : undefined
      );
      
      return reply.status(200).send(result);
    } catch (error) {
      request.log.error({ error }, 'Failed to retrieve menu');
      throw error;
    }
  });
}
