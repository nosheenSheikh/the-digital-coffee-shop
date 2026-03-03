import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing size variants
  await knex('size_variants').del();

  // Insert size variants for Masala Chai (item-001)
  await knex('size_variants').insert([
    {
      menu_item_id: 'item-001',
      size: 'small',
      price_in_paise: 3000, // ₹30.00
      stock_quantity: 100,
    },
    {
      menu_item_id: 'item-001',
      size: 'medium',
      price_in_paise: 4000, // ₹40.00
      stock_quantity: 100,
    },
    {
      menu_item_id: 'item-001',
      size: 'large',
      price_in_paise: 5000, // ₹50.00
      stock_quantity: 80,
    },
  ]);

  // Insert size variants for Cappuccino (item-002)
  await knex('size_variants').insert([
    {
      menu_item_id: 'item-002',
      size: 'small',
      price_in_paise: 12000, // ₹120.00
      stock_quantity: 50,
    },
    {
      menu_item_id: 'item-002',
      size: 'medium',
      price_in_paise: 15000, // ₹150.00
      stock_quantity: 45,
    },
    {
      menu_item_id: 'item-002',
      size: 'large',
      price_in_paise: 18000, // ₹180.00
      stock_quantity: 40,
    },
    {
      menu_item_id: 'item-002',
      size: 'extra_large',
      price_in_paise: 22000, // ₹220.00
      stock_quantity: 30,
    },
  ]);

  // Insert size variants for Cold Coffee (item-003)
  await knex('size_variants').insert([
    {
      menu_item_id: 'item-003',
      size: 'small',
      price_in_paise: 10000, // ₹100.00
      stock_quantity: 60,
    },
    {
      menu_item_id: 'item-003',
      size: 'medium',
      price_in_paise: 13000, // ₹130.00
      stock_quantity: 55,
    },
    {
      menu_item_id: 'item-003',
      size: 'large',
      price_in_paise: 16000, // ₹160.00
      stock_quantity: 0, // Out of stock
    },
    {
      menu_item_id: 'item-003',
      size: 'extra_large',
      price_in_paise: 20000, // ₹200.00
      stock_quantity: 35,
    },
  ]);
}
