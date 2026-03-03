import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('menu_items', (table) => {
    table.string('id', 50).primary();
    table.string('name', 100).notNullable();
    table.text('description');
    table.enum('category', ['beverage', 'food', 'pastry']).notNullable();
    table.jsonb('dietary_info').nullable();
    table.integer('price_in_paise').nullable(); // NULL for beverages, NOT NULL for food/pastry
    table.integer('stock_quantity').nullable(); // NULL for beverages, NOT NULL for food/pastry
    table.timestamps(true, true);

    table.index(['category']);
    table.unique(['name', 'category']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('menu_items');
}
