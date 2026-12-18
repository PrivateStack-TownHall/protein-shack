import swaggerUi from 'swagger-ui-express';

const productMultipartProperties = {
  name: { type: 'string', example: 'Apex 100% Hydrolyzed Whey Isolate (2 kg)' },
  slug: { type: 'string', example: 'apex-hydrolyzed-whey-isolate' },
  brand: { type: 'string', example: 'Protein Shack Labs' },
  subCategory: { type: 'string', example: 'Whey Isolate' },
  description: { type: 'string', example: 'Isolat protein mikrofiltrasi suhu dingin, cepat serap, dan bebas laktosa.' },
  price: { type: 'number', example: 890000 },
  compareAtPrice: { type: 'number', example: 1050000 },
  stock: { type: 'integer', example: 50 },
  categoryId: { type: 'string', format: 'uuid' },
  servingSize: { type: 'string', example: '1 Scoop (30g)' },
  servingsPerContainer: { type: 'integer', example: 66 },
  weight: { type: 'string', example: '2 kg (4.4 lbs)' },
  flavor: { type: 'string', example: 'Vanilla Bean Gelato' },
  goalCollection: { type: 'string', example: 'Muscle Building' },
  protein: { type: 'number', example: 27 },
  carbs: { type: 'number', example: 1 },
  fat: { type: 'number', example: 0.2 },
  calories: { type: 'integer', example: 114 },
  sugar: { type: 'number', example: 0 },
  dietaryTags: { type: 'string', example: 'Lactose Free, Zero Sugar' },
  badgeText: { type: 'string', example: 'BEST SELLER' },
  isFeatured: { type: 'boolean', example: true },
  isBestSeller: { type: 'boolean', example: true },
  isNewArrival: { type: 'boolean', example: false },
  isFreshBatch: { type: 'boolean', example: false },
  image: { type: 'string', format: 'binary', description: 'Primary product image upload or URL string' },
  gallery: {
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Additional gallery images',
  },
};

export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Protein Shack E-Commerce REST API',
    version: '1.0.0',
    description:
      'API documentation for Protein Shack — One-Stop Fitness & Sports Nutrition Store with RBAC (`ADMIN`, `MEMBER`, `GUEST`) and Admin CMS endpoints.\n\n' +
      '**Seeded Test Credentials (Password: `123`):**\n' +
      '- **ADMIN:** `admin@mail.com` / `vincent@owner.com`\n' +
      '- **MEMBER:** `dino@mail.com` / `tests@mail.com` / `dina@mail.com`',
    contact: {
      name: 'Protein Shack Engineering',
      email: 'dev@proteinshack.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'System', description: 'Service health check' },
    { name: 'Authentication', description: 'Registration, login, and profile endpoints' },
    { name: 'Products', description: 'Public catalog, search, featured, and new arrivals' },
    { name: 'Categories', description: 'Storefront product categories' },
    { name: 'Settings', description: 'Public storefront rules and announcement banner' },
    { name: 'Cart', description: 'Guest & member shopping cart with bundle evaluation' },
    { name: 'Orders', description: 'Order placement and order history' },
    { name: 'Vouchers', description: 'Promo voucher validation' },
    { name: 'Admin CMS', description: 'Protected Admin backoffice endpoints (ADMIN role required)' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    parameters: {
      GuestSessionHeader: {
        name: 'x-guest-session',
        in: 'header',
        required: false,
        schema: { type: 'string' },
        description: 'Optional guest session identifier for anonymous cart persistence',
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        summary: 'API Health Check',
        tags: ['System'],
        responses: {
          200: { description: 'Backend service is healthy' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        summary: 'Register a new member account',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Alex Athlete' },
                  email: { type: 'string', format: 'email', example: 'alex@mail.com' },
                  password: { type: 'string', minLength: 6, example: 'Member123!' },
                  phone: { type: 'string', example: '081387654321' },
                },
                required: ['name', 'email', 'password'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Member created successfully' },
          400: { description: 'Validation error or email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'User Login (Admin or Member)',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@mail.com' },
                  password: { type: 'string', example: '123' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful with JWT token' },
          401: { description: 'Invalid email or password' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        summary: 'Get authenticated user profile and addresses',
        tags: ['Authentication'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Current user profile' },
          401: { description: 'Authentication required' },
        },
      },
    },
    '/api/auth/profile': {
      put: {
        summary: 'Update authenticated user profile',
        tags: ['Authentication'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Dino Athlete' },
                  phone: { type: 'string', example: '+6281233334444' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Profile updated successfully' },
          401: { description: 'Authentication required' },
        },
      },
    },
    '/api/products': {
      get: {
        summary: 'Get all products (with filtering and sorting)',
        tags: ['Products'],
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Category slug or comma-separated slugs' },
          { name: 'collection', in: 'query', schema: { type: 'string' }, description: 'Goal collection filter (e.g. Muscle Building)' },
          { name: 'subCategory', in: 'query', schema: { type: 'string' } },
          { name: 'brand', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'minProtein', in: 'query', schema: { type: 'number' } },
          { name: 'isFeatured', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'isBestSeller', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'isNewArrival', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price_asc', 'price_desc', 'protein_desc'] } },
        ],
        responses: {
          200: { description: 'List of sports nutrition & fitness products' },
        },
      },
    },
    '/api/products/featured': {
      get: {
        summary: 'Get featured storefront products',
        tags: ['Products'],
        responses: {
          200: { description: 'Up to 8 featured products' },
        },
      },
    },
    '/api/products/new-arrivals': {
      get: {
        summary: 'Get new arrival and fresh batch products',
        tags: ['Products'],
        responses: {
          200: { description: 'List of new arrival products and next batch time' },
        },
      },
    },
    '/api/products/fresh-batch': {
      get: {
        deprecated: true,
        summary: 'Legacy alias for /api/products/new-arrivals',
        tags: ['Products'],
        responses: {
          200: { description: 'List of new arrival products and next batch time' },
        },
      },
    },
    '/api/products/{slug}': {
      get: {
        summary: 'Get product detail by slug with nutritional facts and related products',
        tags: ['Products'],
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' }, example: 'apex-hydrolyzed-whey-isolate' },
        ],
        responses: {
          200: { description: 'Product detail and related items' },
          404: { description: 'Product not found' },
        },
      },
    },
    '/api/categories': {
      get: {
        summary: 'Get all product categories with item counts',
        tags: ['Categories'],
        responses: {
          200: { description: 'List of categories' },
        },
      },
    },
    '/api/settings/public': {
      get: {
        summary: 'Get public store cart rules & banner settings',
        tags: ['Settings'],
        responses: {
          200: {
            description: 'Public store settings (free_shipping_threshold, standard_shipping_fee, min_order_amount, announcement, brand_tagline)',
          },
        },
      },
    },
    '/api/cart': {
      get: {
        summary: 'Get active cart with bundle evaluation and total protein breakdown',
        tags: ['Cart'],
        security: [{}, { BearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/GuestSessionHeader' }],
        responses: {
          200: { description: 'Current cart items, bundle discounts, and macro sum' },
        },
      },
    },
    '/api/cart/add': {
      post: {
        summary: 'Add product to cart with pack type (single, bundle-3, bundle-5)',
        tags: ['Cart'],
        security: [{}, { BearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/GuestSessionHeader' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  productId: { type: 'string', format: 'uuid' },
                  quantity: { type: 'integer', default: 1 },
                  packType: { type: 'string', enum: ['single', 'bundle-3', 'bundle-5'], default: 'single' },
                  guestSessionId: { type: 'string' },
                },
                required: ['productId'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated cart' },
          404: { description: 'Product not found' },
        },
      },
    },
    '/api/cart/item/{itemId}': {
      put: {
        summary: 'Update cart item quantity (removes item when quantity <= 0)',
        tags: ['Cart'],
        security: [{}, { BearerAuth: [] }],
        parameters: [
          { name: 'itemId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { $ref: '#/components/parameters/GuestSessionHeader' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  quantity: { type: 'integer', example: 2 },
                },
                required: ['quantity'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated cart' },
        },
      },
      delete: {
        summary: 'Remove item from cart',
        tags: ['Cart'],
        security: [{}, { BearerAuth: [] }],
        parameters: [
          { name: 'itemId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { $ref: '#/components/parameters/GuestSessionHeader' },
        ],
        responses: {
          200: { description: 'Updated cart' },
        },
      },
    },
    '/api/cart/sync': {
      post: {
        summary: 'Sync guest cart items into authenticated member cart',
        tags: ['Cart'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  guestItems: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        productId: { type: 'string', format: 'uuid' },
                        quantity: { type: 'integer', default: 1 },
                        packType: { type: 'string', enum: ['single', 'bundle-3', 'bundle-5'], default: 'single' },
                      },
                      required: ['productId'],
                    },
                  },
                },
                required: ['guestItems'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Synchronized member cart' },
          401: { description: 'Authentication required' },
        },
      },
    },
    '/api/orders': {
      post: {
        summary: 'Create an order with server-side bundle, voucher, min-order, and shipping calculation',
        tags: ['Orders'],
        security: [{}, { BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        productId: { type: 'string', format: 'uuid' },
                        quantity: { type: 'integer', example: 1 },
                        packType: { type: 'string', enum: ['single', 'bundle-3', 'bundle-5'], default: 'single' },
                      },
                      required: ['productId', 'quantity'],
                    },
                  },
                  shippingAddress: { type: 'string', example: 'Jl. Senopati No. 12B, Jakarta Selatan' },
                  guestEmail: { type: 'string', format: 'email' },
                  guestName: { type: 'string' },
                  guestPhone: { type: 'string' },
                  shippingCourier: { type: 'string', default: 'JNE Regular' },
                  paymentMethod: { type: 'string', default: 'MANUAL_TRANSFER' },
                  voucherCode: { type: 'string', example: 'PROSHA10' },
                  notes: { type: 'string' },
                },
                required: ['items', 'shippingAddress'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Order created with server-verified totals' },
          400: { description: 'Invalid cart, minimum order not met, or missing guest info' },
        },
      },
    },
    '/api/orders/my': {
      get: {
        summary: 'Get orders belonging to the authenticated member',
        tags: ['Orders'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'List of member orders' },
          401: { description: 'Authentication required' },
        },
      },
    },
    '/api/orders/{identifier}': {
      get: {
        summary: 'Get order detail by order ID or orderNumber',
        tags: ['Orders'],
        security: [{}, { BearerAuth: [] }],
        parameters: [
          { name: 'identifier', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Order detail' },
          403: { description: 'Forbidden for another user order' },
          404: { description: 'Order not found' },
        },
      },
    },
    '/api/vouchers/apply': {
      post: {
        summary: 'Validate voucher code and calculate discount preview',
        tags: ['Vouchers'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  code: { type: 'string', example: 'PROSHA10' },
                  subtotal: { type: 'number', example: 500000 },
                },
                required: ['code'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Voucher valid and discount calculated' },
          400: { description: 'Minimum spend not met or voucher expired' },
          404: { description: 'Voucher not found or inactive' },
        },
      },
    },
    '/api/admin/overview': {
      get: {
        summary: 'Admin Analytics Overview (Admin Role Required)',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Analytics overview (revenue, orders, products, low stock, members)' },
          403: { description: 'Admin access required' },
        },
      },
    },
    '/api/admin/products': {
      get: {
        summary: 'Admin Product List with Stock (Admin Role Required)',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Products list' },
        },
      },
      post: {
        summary: 'Admin Create New Product with Nutritional Profile',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: productMultipartProperties,
                required: ['name', 'description', 'price', 'categoryId'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Product created' },
          400: { description: 'Duplicate slug or name' },
        },
      },
    },
    '/api/admin/products/{id}': {
      put: {
        summary: 'Admin Update Product and/or Uploaded Images',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: productMultipartProperties,
              },
            },
          },
        },
        responses: {
          200: { description: 'Product updated' },
        },
      },
      delete: {
        summary: 'Admin Delete Product',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          200: { description: 'Product deleted' },
        },
      },
    },
    '/api/admin/products/{id}/stock': {
      patch: {
        summary: 'Admin Quick Update Product Stock',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  stock: { type: 'integer', example: 75 },
                },
                required: ['stock'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Stock updated' },
        },
      },
    },
    '/api/admin/orders': {
      get: {
        summary: 'Admin Orders List (optional status filter)',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: [
                'PENDING_PAYMENT',
                'PAYMENT_VERIFIED',
                'PROCESSING',
                'PACKING',
                'OUT_FOR_DELIVERY',
                'COMPLETED',
                'CANCELLED',
              ],
            },
          },
        ],
        responses: {
          200: { description: 'Orders list' },
        },
      },
    },
    '/api/admin/orders/{id}/status': {
      patch: {
        summary: 'Admin Update Order Status, Payment Status, and Tracking Number',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: {
                    type: 'string',
                    enum: [
                      'PENDING_PAYMENT',
                      'PAYMENT_VERIFIED',
                      'PROCESSING',
                      'PACKING',
                      'OUT_FOR_DELIVERY',
                      'COMPLETED',
                      'CANCELLED',
                    ],
                  },
                  paymentStatus: {
                    type: 'string',
                    enum: ['UNPAID', 'PAID', 'EXPIRED', 'FAILED'],
                  },
                  trackingNumber: { type: 'string', example: 'JNE-88291039401' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Order status updated' },
        },
      },
    },
    '/api/admin/cart-rules': {
      get: {
        summary: 'Get Cart Rules & Site Settings',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Cart rules' },
        },
      },
      put: {
        summary: 'Update Cart Rules & Site Settings',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  free_shipping_threshold: { type: 'number', example: 200000 },
                  min_order_amount: { type: 'number', example: 0 },
                  announcement: { type: 'string', example: 'Gratis Ongkir otomatis belanja min. Rp 200.000' },
                  next_batch_time: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Cart rules updated' },
        },
      },
    },
    '/api/admin/cart-analytics': {
      get: {
        summary: 'Get Active Cart Analytics',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Active carts and cart item counts' },
        },
      },
    },
    '/api/admin/vouchers': {
      get: {
        summary: 'Admin List All Vouchers',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Vouchers list' },
        },
      },
      post: {
        summary: 'Admin Create New Promo Voucher',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  code: { type: 'string', example: 'FIT20' },
                  discountType: { type: 'string', enum: ['PERCENT', 'FIXED'], default: 'PERCENT' },
                  discountValue: { type: 'number', example: 20 },
                  minSpend: { type: 'number', default: 0, example: 250000 },
                  maxDiscount: { type: 'number', example: 100000 },
                  expiryDate: { type: 'string', format: 'date-time' },
                },
                required: ['code', 'discountValue'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Voucher created' },
        },
      },
    },
    '/api/admin/vouchers/{id}': {
      delete: {
        summary: 'Admin Delete Voucher',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          200: { description: 'Voucher deleted' },
        },
      },
    },
  },
};

export const setupSwagger = (app) => {
  app.get('/api/docs.json', (req, res) => {
    res.json(swaggerDocument);
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
};
