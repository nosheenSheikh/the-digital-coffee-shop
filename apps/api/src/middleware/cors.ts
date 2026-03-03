import { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';

/**
 * Configure CORS middleware
 * Allows frontend (http://localhost:5173) to access API in development
 */
export async function configureCors(fastify: FastifyInstance): Promise<void> {
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:5173', // Vite dev server
    'http://localhost:4173', // Vite preview server
  ];

  await fastify.register(cors, {
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., mobile apps, curl, Postman)
      if (!origin) {
        callback(null, true);
        return;
      }

      // Check if origin is in allowed list
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      // In production, reject unauthorized origins
      if (process.env.NODE_ENV === 'production') {
        callback(new Error('Not allowed by CORS'), false);
        return;
      }

      // In development, allow all origins
      callback(null, true);
    },
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  fastify.log.info(`CORS configured for origins: ${allowedOrigins.join(', ')}`);
}
