import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing data
  await knex('size_variants').del();
  await knex('order_line_items').del();
  await knex('orders').del();
  await knex('menu_items').del();

  // Insert beverages (with size variants, no direct price/stock)
  await knex('menu_items').insert([
    {
      id: 'item-001',
      name: 'Masala Chai',
      description: 'Traditional Indian spiced tea with milk and aromatic spices',
      category: 'beverage',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: null,
      stock_quantity: null,
    },
    {
      id: 'item-002',
      name: 'Cappuccino',
      description: 'Espresso with steamed milk and thick foam layer',
      category: 'beverage',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: null,
      stock_quantity: null,
    },
    {
      id: 'item-003',
      name: 'Cold Coffee',
      description: 'Chilled coffee blended with milk and ice',
      category: 'beverage',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: null,
      stock_quantity: null,
    },
  ]);

  // Insert food items (with direct price/stock, no size variants)
  await knex('menu_items').insert([
    {
      id: 'item-004',
      name: 'Samosa',
      description: 'Crispy fried pastry with spiced potato filling',
      category: 'food',
      dietary_info: JSON.stringify(['vegetarian', 'vegan']),
      price_in_paise: 3000, // ₹30.00
      stock_quantity: 50,
    },
    {
      id: 'item-005',
      name: 'Paneer Sandwich',
      description: 'Grilled sandwich with Indian cottage cheese and vegetables',
      category: 'food',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: 8000, // ₹80.00
      stock_quantity: 30,
    },
    {
      id: 'item-006',
      name: 'Vada Pav',
      description: 'Mumbai-style spiced potato fritter in a bun',
      category: 'food',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: 4000, // ₹40.00
      stock_quantity: 40,
    },
  ]);

  // Insert pastries (with direct price/stock, no size variants)
  await knex('menu_items').insert([
    {
      id: 'item-007',
      name: 'Chocolate Croissant',
      description: 'Buttery, flaky pastry with rich chocolate filling',
      category: 'pastry',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: 12000, // ₹120.00
      stock_quantity: 25,
    },
    {
      id: 'item-008',
      name: 'Blueberry Muffin',
      description: 'Soft, moist muffin loaded with fresh blueberries',
      category: 'pastry',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: 10000, // ₹100.00
      stock_quantity: 20,
    },
    {
      id: 'item-009',
      name: 'Gulab Jamun',
      description: 'Traditional Indian sweet made with milk solids in sugar syrup',
      category: 'pastry',
      dietary_info: JSON.stringify(['vegetarian']),
      price_in_paise: 6000, // ₹60.00
      stock_quantity: 35,
    },
  ]);
}
