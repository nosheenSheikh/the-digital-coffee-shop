import { FastifyInstance } from 'fastify';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

/**
 * Configure Fastify schema validation with AJV
 * Uses strict mode for OpenAPI schema compliance
 */
export function configureValidation(fastify: FastifyInstance): void {
  const ajv = new Ajv({
    removeAdditional: true, // Remove additional properties not in schema
    useDefaults: true, // Use default values from schema
    coerceTypes: true, // Coerce types (e.g., string to number)
    allErrors: true, // Report all validation errors
    strict: true, // Strict mode for OpenAPI compliance
  });

  // Add format validators (email, uri, date-time, etc.)
  addFormats(ajv);

  // Custom format for Indian postal codes (6 digits)
  ajv.addFormat('indian-postal-code', {
    type: 'string',
    validate: (value: string) => /^\d{6}$/.test(value),
  });

  // Custom format for Indian phone numbers (10 digits)
  ajv.addFormat('indian-phone', {
    type: 'string',
    validate: (value: string) => /^[6-9]\d{9}$/.test(value),
  });

  // Set the custom AJV instance
  fastify.setValidatorCompiler(({ schema }) => {
    return ajv.compile(schema);
  });

  fastify.log.info('Schema validation configured with AJV');
}
