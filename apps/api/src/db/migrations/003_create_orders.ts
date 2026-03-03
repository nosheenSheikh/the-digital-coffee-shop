import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('orders', (table) => {
    table.string('id', 50).primary();
    table.enum('status', ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']).notNullable().defaultTo('pending');
    table.string('customer_name', 100).notNullable();
    table.string('customer_email', 255).nullable();
    table.string('customer_phone', 20).nullable();
    table.string('delivery_street', 200).notNullable();
    table.string('delivery_city', 100).notNullable();
    table.string('delivery_state', 100).notNullable();
    table.string('delivery_postal_code', 6).notNullable();
    table.integer('total_price_in_paise').notNullable();
    table.timestamps(true, true);

    table.index(['status']);
    table.index(['created_at']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('orders');
}
