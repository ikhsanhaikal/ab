const { SELF_URL, WEBHOOK_SERVICE_URL } = require('./config');

const openapiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Webhook Client (demo subscriber)',
    version: '1.0',
    description:
      'Dummy subscriber used to exercise the webhook service. Registers itself, ' +
      'receives events, and lets you inspect what arrived.',
  },
  paths: {
    '/webhook': {
      post: {
        summary: 'Receiver endpoint — the webhook service POSTs events here',
        tags: ['receiver'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  eventType: { type: 'string', example: 'order.paid' },
                  payload: {
                    type: 'object',
                    example: { orderId: '123', amount: 42 },
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Event accepted' } },
      },
    },
    '/received': {
      get: {
        summary: 'List every event this client has received so far',
        tags: ['inspection'],
        responses: {
          200: {
            description: 'Array of received events',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      eventType: { type: 'string' },
                      payload: { type: 'object' },
                      receivedAt: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/subscribe': {
      post: {
        summary: `Register ${SELF_URL} with the webhook service (${WEBHOOK_SERVICE_URL})`,
        tags: ['subscription'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['events'],
                properties: {
                  events: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['order.created', 'order.paid'],
                  },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Forwarded to webhook service' } },
      },
      delete: {
        summary: 'Unsubscribe this client from one, some, or all event types',
        tags: ['subscription'],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  events: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['order.created'],
                    description: 'Omit to unsubscribe from everything.',
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Forwarded to webhook service' } },
      },
    },
  },
};

module.exports = { openapiSpec };
