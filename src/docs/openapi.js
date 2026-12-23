const bearer = [{ bearerAuth: [] }];
const json = (schema) => ({ content: { 'application/json': { schema } } });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const err = (description) => ({ description, ...json(ref('Error')) });
const idParam = (name = 'id') => ({ name, in: 'path', required: true, schema: { type: 'string' } });

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'TaskPro API',
    version: '1.0.0',
    description: 'Boards, columns and cards. Log in first, then press Authorize and paste the token.',
  },
  servers: [{ url: '/api' }],
  tags: [{ name: 'Auth' }, { name: 'Users' }, { name: 'Boards' }, { name: 'Columns' }, { name: 'Cards' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { message: { type: 'string' } } },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string' },
          theme: { type: 'string', enum: ['light', 'violet', 'dark'] },
          avatarURL: { type: 'string' },
        },
      },
      AuthResponse: { type: 'object', properties: { user: ref('User'), token: { type: 'string' } } },
      Board: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          title: { type: 'string' },
          icon: { type: 'string', example: 'icon-1' },
          background: { type: 'string', example: 'none' },
        },
      },
      Card: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['without', 'low', 'medium', 'high'] },
          deadline: { type: 'string', format: 'date-time' },
          column: { type: 'string' },
        },
      },
      Column: {
        type: 'object',
        properties: { _id: { type: 'string' }, title: { type: 'string' }, cards: { type: 'array', items: ref('Card') } },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register and log in',
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['name', 'email', 'password'],
            properties: {
              name: { type: 'string', minLength: 2, maxLength: 32 },
              email: { type: 'string', example: 'user@example.com' },
              password: { type: 'string', minLength: 8, maxLength: 64 },
            },
          }),
        },
        responses: { 201: { description: 'Created', ...json(ref('AuthResponse')) }, 400: err('Validation error'), 409: err('Email in use') },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in',
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['email', 'password'],
            properties: { email: { type: 'string' }, password: { type: 'string' } },
          }),
        },
        responses: { 200: { description: 'OK', ...json(ref('AuthResponse')) }, 400: err('Validation error'), 401: err('Wrong email or password') },
      },
    },
    '/auth/logout': {
      post: { tags: ['Auth'], summary: 'Log out', security: bearer, responses: { 204: { description: 'Logged out' }, 401: err('Not authorized') } },
    },
    '/users/current': {
      get: {
        tags: ['Users'],
        summary: 'Current user',
        security: bearer,
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) }, 401: err('Not authorized') },
      },
    },
    '/users/profile': {
      patch: {
        tags: ['Users'],
        summary: 'Update name, email or password',
        security: bearer,
        requestBody: {
          required: true,
          ...json({ type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' }, password: { type: 'string' } } }),
        },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) }, 400: err('Validation error'), 409: err('Email in use') },
      },
    },
    '/users/theme': {
      patch: {
        tags: ['Users'],
        summary: 'Change theme',
        security: bearer,
        requestBody: {
          required: true,
          ...json({ type: 'object', required: ['theme'], properties: { theme: { type: 'string', enum: ['light', 'violet', 'dark'] } } }),
        },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) }, 400: err('Validation error') },
      },
    },
    '/users/avatar': {
      patch: {
        tags: ['Users'],
        summary: 'Upload avatar (image up to 3 MB)',
        security: bearer,
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: { type: 'object', properties: { avatar: { type: 'string', format: 'binary' } } },
            },
          },
        },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { avatarURL: { type: 'string' } } }) }, 400: err('No image') },
      },
    },
    '/users/help': {
      post: {
        tags: ['Users'],
        summary: 'Send a help request',
        security: bearer,
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['email', 'comment'],
            properties: { email: { type: 'string' }, comment: { type: 'string', minLength: 5 } },
          }),
        },
        responses: { 201: { description: 'Sent' }, 400: err('Validation error') },
      },
    },
    '/boards': {
      get: {
        tags: ['Boards'],
        summary: 'List own boards',
        security: bearer,
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { boards: { type: 'array', items: ref('Board') } } }) } },
      },
      post: {
        tags: ['Boards'],
        summary: 'Create board',
        security: bearer,
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['title'],
            properties: { title: { type: 'string' }, icon: { type: 'string' }, background: { type: 'string' } },
          }),
        },
        responses: { 201: { description: 'Created', ...json({ type: 'object', properties: { board: ref('Board') } }) }, 400: err('Validation error') },
      },
    },
    '/boards/{id}': {
      get: {
        tags: ['Boards'],
        summary: 'Board with columns and cards',
        security: bearer,
        parameters: [idParam()],
        responses: {
          200: {
            description: 'OK',
            ...json({ type: 'object', properties: { board: ref('Board'), columns: { type: 'array', items: ref('Column') } } }),
          },
          404: err('Board not found'),
        },
      },
      patch: {
        tags: ['Boards'],
        summary: 'Edit board (title, icon, background)',
        security: bearer,
        parameters: [idParam()],
        requestBody: {
          required: true,
          ...json({ type: 'object', properties: { title: { type: 'string' }, icon: { type: 'string' }, background: { type: 'string' } } }),
        },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { board: ref('Board') } }) }, 404: err('Board not found') },
      },
      delete: {
        tags: ['Boards'],
        summary: 'Delete board with its columns and cards',
        security: bearer,
        parameters: [idParam()],
        responses: { 200: { description: 'Deleted' }, 404: err('Board not found') },
      },
    },
    '/boards/{boardId}/columns': {
      post: {
        tags: ['Columns'],
        summary: 'Add column',
        security: bearer,
        parameters: [idParam('boardId')],
        requestBody: { required: true, ...json({ type: 'object', required: ['title'], properties: { title: { type: 'string' } } }) },
        responses: { 201: { description: 'Created', ...json({ type: 'object', properties: { column: ref('Column') } }) }, 404: err('Board not found') },
      },
    },
    '/columns/{id}': {
      patch: {
        tags: ['Columns'],
        summary: 'Rename column',
        security: bearer,
        parameters: [idParam()],
        requestBody: { required: true, ...json({ type: 'object', required: ['title'], properties: { title: { type: 'string' } } }) },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { column: ref('Column') } }) }, 404: err('Column not found') },
      },
      delete: {
        tags: ['Columns'],
        summary: 'Delete column with its cards',
        security: bearer,
        parameters: [idParam()],
        responses: { 200: { description: 'Deleted' }, 404: err('Column not found') },
      },
    },
    '/columns/{columnId}/cards': {
      post: {
        tags: ['Cards'],
        summary: 'Add card (deadline cannot be in the past)',
        security: bearer,
        parameters: [idParam('columnId')],
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['title', 'description', 'deadline'],
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              priority: { type: 'string', enum: ['without', 'low', 'medium', 'high'], default: 'without' },
              deadline: { type: 'string', format: 'date-time' },
            },
          }),
        },
        responses: { 201: { description: 'Created', ...json({ type: 'object', properties: { card: ref('Card') } }) }, 400: err('Validation error'), 404: err('Column not found') },
      },
    },
    '/cards/{id}': {
      patch: {
        tags: ['Cards'],
        summary: 'Edit card',
        security: bearer,
        parameters: [idParam()],
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              priority: { type: 'string', enum: ['without', 'low', 'medium', 'high'] },
              deadline: { type: 'string', format: 'date-time' },
            },
          }),
        },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { card: ref('Card') } }) }, 404: err('Card not found') },
      },
      delete: {
        tags: ['Cards'],
        summary: 'Delete card',
        security: bearer,
        parameters: [idParam()],
        responses: { 200: { description: 'Deleted' }, 404: err('Card not found') },
      },
    },
    '/cards/{id}/move': {
      patch: {
        tags: ['Cards'],
        summary: 'Move card to another column of the same board',
        security: bearer,
        parameters: [idParam()],
        requestBody: { required: true, ...json({ type: 'object', required: ['columnId'], properties: { columnId: { type: 'string' } } }) },
        responses: { 200: { description: 'OK', ...json({ type: 'object', properties: { card: ref('Card') } }) }, 404: err('Card or column not found') },
      },
    },
  },
};
