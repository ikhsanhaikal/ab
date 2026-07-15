const express = require('express');
const swaggerUi = require('swagger-ui-express');
const store = require('./store');
const { openapiSpec } = require('./openapi');
const { SELF_URL, WEBHOOK_SERVICE_URL } = require('./config');

const app = express();
app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.post('/webhook', (req, res) => {
  const { eventType, payload } = req.body || {};
  const entry = store.record(eventType, payload);
  console.log('Received event:', entry);
  res.status(200).json({ received: true });
});

app.get('/received', (req, res) => {
  res.json(store.all());
});

app.post('/subscribe', async (req, res) => {
  const { events } = req.body || {};
  const upstream = await fetch(`${WEBHOOK_SERVICE_URL}/events`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: SELF_URL, events }),
  });
  const body = await upstream.json();
  res.status(upstream.status).json(body);
});

app.delete('/subscribe', async (req, res) => {
  const { events } = req.body || {};
  const upstream = await fetch(`${WEBHOOK_SERVICE_URL}/events`, {
    method: 'DELETE',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: SELF_URL, events }),
  });
  const body = await upstream.json();
  res.status(upstream.status).json(body);
});

module.exports = app;
