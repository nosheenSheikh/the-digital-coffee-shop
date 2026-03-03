import { rest } from 'msw';

const API_BASE_URL = 'http://localhost:3000';

export const handlers = [
  // GET /v1/menu - Mock menu response matching backend format
  rest.get(`${API_BASE_URL}/v1/menu`, (req, res, ctx) => {
    const category = req.url.searchParams.get('category');

    // Mock menu data matching actual backend response
    const allItems = [
      {
        id: 'item-001',
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea',
        category: 'beverage',
        dietaryInfo: ['vegetarian'],
        available: true,
        sizeVariants: [
          { size: 'small', priceInPaise: 3000, stockQuantity: 100, available: true },
          { size: 'medium', priceInPaise: 4000, stockQuantity: 100, available: true },
          { size: 'large', priceInPaise: 5000, stockQuantity: 80, available: true },
        ],
      },
      {
        id: 'item-002',
        name: 'Cappuccino',
        description: 'Espresso with steamed milk foam',
        category: 'beverage',
        available: true,
        sizeVariants: [
          { size: 'small', priceInPaise: 10000, stockQuantity: 50, available: true },
          { size: 'large', priceInPaise: 15000, stockQuantity: 30, available: true },
        ],
      },
      {
        id: 'item-003',
        name: 'Samosa',
        description: 'Crispy fried pastry with spiced potato filling',
        category: 'food',
        dietaryInfo: ['vegetarian', 'vegan'],
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      },
      {
        id: 'item-004',
        name: 'Croissant',
        description: 'Buttery French pastry',
        category: 'pastry',
        priceInPaise: 8000,
        stockQuantity: 20,
        available: true,
      },
      {
        id: 'item-005',
        name: 'Paneer Sandwich',
        description: 'Grilled sandwich with Indian cottage cheese',
        category: 'food',
        dietaryInfo: ['vegetarian'],
        priceInPaise: 12000,
        stockQuantity: 0,
        available: false,
      },
    ];

    // Filter by category if provided
    const filteredItems = category
      ? allItems.filter((item) => item.category === category)
      : allItems;

    return res(
      ctx.status(200),
      ctx.json({
        items: filteredItems,
        totalCount: filteredItems.length,
      })
    );
  }),

  // POST /v1/orders - Mock order creation
  rest.post(`${API_BASE_URL}/v1/orders`, async (req, res, ctx) => {
    const body = await req.json();
    return res(
      ctx.status(201),
      ctx.json({
        id: 'order-20240101-001',
        status: 'pending',
        ...body,
        totalPriceInPaise: 10000,
        createdAt: new Date().toISOString(),
      })
    );
  }),

  // PATCH /v1/orders/:id/status - Mock status update
  rest.patch(`${API_BASE_URL}/v1/orders/:id/status`, async (req, res, ctx) => {
    const { id } = req.params;
    const body = await req.json();
    return res(
      ctx.status(200),
      ctx.json({
        id,
        status: body.status,
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        deliveryAddress: {
          street: '123 Test St',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
        },
        lineItems: [],
        totalPriceInPaise: 10000,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    );
  }),
];
