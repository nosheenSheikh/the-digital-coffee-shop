import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

/**
 * RFC 9457 Problem Details format
 * https://www.rfc-editor.org/rfc/rfc9457.html
 */
interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  [key: string]: unknown;
}

/**
 * Global error handler middleware
 * Converts errors to RFC 9457 Problem Details format
 */
export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  request.log.error(error);

  // Validation errors (from Fastify schema validation)
  if (error.validation) {
    const problemDetails: ProblemDetails = {
      type: 'https://api.coffee-shop.com/errors/validation-error',
      title: 'Validation Error',
      status: 400,
      detail: error.message,
      instance: request.url,
      errors: error.validation,
    };
    return reply.status(400).send(problemDetails);
  }

  // Zod validation errors
  if (error instanceof ZodError) {
    const problemDetails: ProblemDetails = {
      type: 'https://api.coffee-shop.com/errors/validation-error',
      title: 'Validation Error',
      status: 400,
      detail: 'Request validation failed',
      instance: request.url,
      errors: error.errors,
    };
    return reply.status(400).send(problemDetails);
  }

  // Business logic errors (with custom statusCode)
  if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
    const problemDetails: ProblemDetails = {
      type: `https://api.coffee-shop.com/errors/${error.name.toLowerCase()}`,
      title: error.name,
      status: error.statusCode,
      detail: error.message,
      instance: request.url,
    };
    return reply.status(error.statusCode).send(problemDetails);
  }

  // Database errors
  if (error.message.includes('database') || error.message.includes('relation')) {
    const problemDetails: ProblemDetails = {
      type: 'https://api.coffee-shop.com/errors/database-error',
      title: 'Database Error',
      status: 500,
      detail: 'An error occurred while accessing the database',
      instance: request.url,
    };
    return reply.status(500).send(problemDetails);
  }

  // Default internal server error
  const problemDetails: ProblemDetails = {
    type: 'https://api.coffee-shop.com/errors/internal-server-error',
    title: 'Internal Server Error',
    status: 500,
    detail: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : error.message,
    instance: request.url,
  };

  reply.status(500).send(problemDetails);
}
