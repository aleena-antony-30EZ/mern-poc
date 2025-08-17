const express = require('express');
const promBundle = require('express-prom-bundle');

const app = express();

// Prometheus metrics middleware
const metricsMiddleware = promBundle({ includeMethod: true });
app.use(metricsMiddleware);

// Your existing routes
app.get('/', (req, res) => res.send('Backend running!'));

app.listen(3001, () => console.log('Backend listening on port 3001'));

