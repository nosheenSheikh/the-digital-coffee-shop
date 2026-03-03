import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('size_variants', (table) => {
    table.increments('id').primary();
    table.string('menu_item_id', 50).notNullable();
    table.enum('size', ['small', 'medium', 'large', 'extra_large']).notNullable();
    table.integer('price_in_paise').notNullable();
    table.integer('stock_quantity').notNullable().defaultTo(0);

    table.foreign('menu_item_id').references('menu_items.id').onDelete('CASCADE');
    table.unique(['menu_item_id', 'size']);
    table.index(['menu_item_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('size_variants');
}
