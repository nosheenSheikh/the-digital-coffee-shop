import 'dotenv/config';
import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { errorHandler } from './middleware/error-handler';
import { configureValidation } from './middleware/validation';
import { configureCors } from './middleware/cors';
import { registerMenuRoutes } from './routes/menuRoutes';
import { registerOrderRoutes } from './routes/orderRoutes';
import { registerOrderStatusRoutes } from './routes/orderStatusRoutes';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import YAML from 'yaml';

/**
 * Create and configure Fastify server
 */
async function buildServer() {
  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport:
        process.env.NODE_ENV === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
  });

  // Configure validation
  configureValidation(fastify);

  // Configure CORS
  await configureCors(fastify);

  // Load OpenAPI specification - try multiple paths for flexibility
  const openApiPaths = [
    join(process.cwd(), '../../api-specs/openapi.yaml'),  // From apps/api
    join(process.cwd(), 'api-specs/openapi.yaml'),         // From workspace root
    join(process.cwd(), '../../specs/001-coffee-shop-api/openapi.yaml'),  // From apps/api (alt)
    join(process.cwd(), 'specs/001-coffee-shop-api/openapi.yaml'),        // From workspace root (alt)
  ];
  
  let openApiPath = openApiPaths.find(path => existsSync(path));
  if (!openApiPath) {
    throw new Error(`OpenAPI spec not found. Tried: ${openApiPaths.join(', ')}`);
  }
  
  const openApiContent = readFileSync(openApiPath, 'utf-8');
  const openApiSpec = YAML.parse(openApiContent);
  
  fastify.log.info(`OpenAPI schema loaded from: ${openApiPath}`);

  // Register Swagger plugin
  await fastify.register(swagger, {
    mode: 'static',
    specification: {
      document: openApiSpec,
    },
  });

  // Register Swagger UI
  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: true,
  });

  // Health check endpoint
  fastify.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  // Register API routes
  await registerMenuRoutes(fastify);
  await registerOrderRoutes(fastify);
  await registerOrderStatusRoutes(fastify);

  // Set global error handler
  fastify.setErrorHandler(errorHandler);

  return fastify;
}

/**
 * Start the server
 */
async function start() {
  try {
    const fastify = await buildServer();
    const port = Number(process.env.PORT) || 3000;
    const host = process.env.HOST || '0.0.0.0';

    await fastify.listen({ port, host });

    fastify.log.info(`Server listening on http://${host}:${port}`);
    fastify.log.info(`API Documentation available at http://${host}:${port}/docs`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

// Export for testing
export { buildServer, start };

// Start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  start();
}
