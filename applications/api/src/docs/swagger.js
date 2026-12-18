import swaggerUi from 'swagger-ui-express';

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Protein Shack E-Commerce REST API',
    version: '1.0.0',
    description: 'API documentation for Protein Shack Artisanal Bakery with RBAC (Admin, Member, Guest) and Admin CMS endpoints.',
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
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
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
                  name: { type: 'string', example: 'Alexandre Fitness' },
                  email: { type: 'string', example: 'member@proteinshack.com' },
                  password: { type: 'string', example: 'Member123!' },
                  phone: { type: 'string', example: '081387654321' },
                },
                required: ['name', 'email', 'password'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Member created successfully' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'User Login (Admin, Member, Guest)',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'admin@proteinshack.com' },
                  password: { type: 'string', example: 'Admin123!' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful with JWT token' },
        },
      },
    },
    '/api/products': {
      get: {
        summary: 'Get all protein cookies (Filter by category, search, protein content, sort)',
        tags: ['Products'],
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'minProtein', in: 'query', schema: { type: 'number' } },
          { name: 'isFeatured', in: 'query', schema: { type: 'string' } },
          { name: 'isFreshBatch', in: 'query', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price_asc', 'price_desc', 'protein_desc'] } },
        ],
        responses: {
          200: { description: 'List of cookies' },
        },
      },
    },
    '/api/products/{slug}': {
      get: {
        summary: 'Get protein cookie detail by slug with nutritional facts',
        tags: ['Products'],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Product detail' },
        },
      },
    },
    '/api/cart': {
      get: {
        summary: 'Get active cart and total protein breakdown',
        tags: ['Cart'],
        responses: {
          200: { description: 'Current cart items and macro sum' },
        },
      },
    },
    '/api/cart/add': {
      post: {
        summary: 'Add cookie to cart with pack type (single, 4-pack, 8-pack, 12-pack)',
        tags: ['Cart'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  productId: { type: 'string' },
                  quantity: { type: 'number', default: 1 },
                  packType: { type: 'string', enum: ['single', '4-pack', '8-pack', '12-pack'], default: 'single' },
                },
                required: ['productId'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Cart updated' },
        },
      },
    },
    '/api/admin/overview': {
      get: {
        summary: 'Admin Analytics Overview (Admin Role Required)',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Analytics data' },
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
        summary: 'Admin Create New Cookie with Nutritional Profile',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          201: { description: 'Product created' },
        },
      },
    },
    '/api/admin/cart-rules': {
      get: {
        summary: 'Get Cart Rules & Free Shipping Threshold',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Cart rules' },
        },
      },
      put: {
        summary: 'Update Cart Rules & Free Shipping Threshold',
        tags: ['Admin CMS'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Cart rules updated' },
        },
      },
    },
  },
};

export const setupSwagger = (app) => {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
};
