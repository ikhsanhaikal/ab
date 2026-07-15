const app = require('./src/app');
const { PORT } = require('./src/config');

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Webhook client listening on http://127.0.0.1:${PORT}`);
  console.log(`Swagger docs at http://127.0.0.1:${PORT}/docs`);
});
