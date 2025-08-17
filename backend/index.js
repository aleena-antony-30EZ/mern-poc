// ~/projects/mern-poc/backend/index.js
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const clientMetrics = require('prom-client');

const app = express();
app.use(express.json());
app.use(cors());

// ----- Prometheus metrics -----
const register = clientMetrics.register;
clientMetrics.collectDefaultMetrics(); // CPU, memory, event loop, GC, etc.

const httpRequests = new clientMetrics.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status']
});

// helper to record
function record(method, route, status) {
  httpRequests.inc({ method, route, status });
}

// ----- Mongo helper -----
async function getDb() {
  const uri = process.env.MONGO_URI || 'mongodb://mongo:27017/mern';
  const client = new MongoClient(uri);
  await client.connect();
  return client;
}

// health
app.get('/health', (req, res) => {
  record('GET', '/health', '200');
  res.json({ status: 'ok' });
});

// metrics endpoint for Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// API
app.get('/api/hello', (req, res) => {
  record('GET', '/api/hello', '200');
  res.json({ message: 'Hello from backend' });
});

app.get('/api/users', async (req, res) => {
  try {
    const client = await getDb();
    const db = client.db('mern');
    const users = await db.collection('users').find({}).toArray();
    await client.close();
    record('GET', '/api/users', '200');
    res.json(users);
  } catch (e) {
    console.error(e);
    record('GET', '/api/users', '500');
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const client = await getDb();
    const db = client.db('mern');
    const user = req.body || { name: 'anonymous' };
    const r = await db.collection('users').insertOne(user);
    await client.close();
    record('POST', '/api/users', '201');
    res.status(201).json({ insertedId: r.insertedId });
  } catch (e) {
    console.error(e);
    record('POST', '/api/users', '500');
    res.status(500).json({ error: e.message });
  }
});

const PORT = parseInt(process.env.PORT || '3001', 10);
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));

