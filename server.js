import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 3000;

// absolute path of this file's folder, so the server works from any working directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---- data ----
const COURSES = [
  { id: 1, title: 'Introduction to Programming', credits: 6 },
  { id: 2, title: 'Web Programming', credits: 5 },
  { id: 3, title: 'Database Systems', credits: 5 },
  { id: 4, title: 'Software Engineering', credits: 4 },
];

// ---- middleware (registered before the routes) ----
let requestsServed = 0;

// 1. request logger: one line per request
function requestLogger(req, res, next) {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next();
}

// 2. request counter: counts every request that reaches the server
function requestCounter(req, res, next) {
  requestsServed += 1;
  next();
}

app.use(requestLogger);
app.use(requestCounter);

// ---- static files: GET / serves public/index.html ----
app.use(express.static(path.join(__dirname, 'public')));

// ---- routes ----
app.get('/hello', (req, res) => {
  res.send("Hello from Abdurrahman's server");
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send('User-agent: *\nDisallow: /api/admin\n');
});

app.get('/old-page', (req, res) => {
  res.redirect('/hello');
});

app.get('/api/courses', (req, res) => {
  res.json(COURSES);
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    nodeVersion: process.version,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get('/api/headers', (req, res) => {
  res.json({
    userAgent: req.get('User-Agent') ?? null,
    accept: req.get('Accept') ?? null,
  });
});

app.post('/api/subscribe', (req, res) => {
  res.status(201).json({ subscribed: true });
});

app.get('/api/admin', (req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

app.get('/api/stats', (req, res) => {
  res.json({ requestsServed });
});

// ---- 404 fallback: registered LAST so it never hides a real route ----
// (Express 5 does not accept app.get('*'); app.use without a path matches everything)
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'Not found' });
  } else {
    res.status(404).type('text/plain').send(`Page not found: ${req.path}`);
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
