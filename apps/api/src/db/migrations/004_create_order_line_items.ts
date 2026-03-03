import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('order_line_items', (table) => {
    table.increments('id').primary();
    table.string('order_id', 50).notNullable();
    table.string('menu_item_id', 50).notNullable();
    table.string('menu_item_name', 100).notNullable();
    table.integer('quantity').notNullable();
    table.enum('size', ['small', 'medium', 'large', 'extra_large']).nullable();
    table.integer('price_in_paise').notNullable();
    table.integer('line_total').notNullable();

    table.foreign('order_id').references('orders.id').onDelete('CASCADE');
    table.foreign('menu_item_id').references('menu_items.id').onDelete('RESTRICT');
    table.index(['order_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('order_line_items');
}
