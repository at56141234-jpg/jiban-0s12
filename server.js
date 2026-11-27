const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const store = require('./server/services/store');
const eventBus = require('./server/services/eventBus');
const supabaseService = require('./server/services/supabase');

const authRouter = require('./server/routes/auth');
const disastersRouter = require('./server/routes/disasters');
const alertsRouter = require('./server/routes/alerts');
const sosRouter = require('./server/routes/sos');
const rescueRouter = require('./server/routes/rescue');
const facilitiesRouter = require('./server/routes/facilities');
const notificationsRouter = require('./server/routes/notifications');
const aiRouter = require('./server/routes/ai');
const systemRouter = require('./server/routes/system');
const incidentsRouter = require('./server/routes/incidents');
const governmentRouter = require('./server/routes/government');
const familyRouter = require('./server/routes/family');
const nebRouter = require('./server/routes/neb');
const submissionsRouter = require('./server/routes/submissions');

const app = express();
const server = http.createServer(app);

eventBus.attach(server);

app.use(cors());
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));

app.use(express.static(path.join(__dirname, 'public'), {
  etag: false,
  maxAge: '1h'
}));

app.use('/api/auth', authRouter);
app.use('/api/disasters', disastersRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/sos', sosRouter);
app.use('/api/rescue', rescueRouter);
app.use('/api/facilities', facilitiesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/system', systemRouter);
app.use('/api/incidents', incidentsRouter);
app.use('/api/government', governmentRouter);
app.use('/api/family', familyRouter);
app.use('/api/neb', nebRouter);
app.use('/api/submissions', submissionsRouter);

app.get('/manifest.json', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'manifest.json'));
});

app.get('/sw.js', (req, res) => {
  res.setHeader('Service-Worker-Allowed', '/');
  res.setHeader('Content-Type', 'application/javascript');
  res.sendFile(path.join(__dirname, 'public', 'sw.js'));
});

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, error: 'Endpoint not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
  res.status(500).json({ success: false, error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`JEEVAN 360 Production Server listening on http://localhost:${PORT}`);
  supabaseService.seedIfEmpty().catch(() => {});
});

module.exports = { app, server };
