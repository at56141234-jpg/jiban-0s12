/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — API Server for Persistent Data + File Uploads
   Run alongside Vite: node api-server.js
   ═══════════════════════════════════════════════════════════════ */

const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data', 'site-data.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Prevent caching for API routes so changes show instantly across devices
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Multer storage for drag-and-drop file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.body.folder || 'general';
    const uploadPath = path.join(UPLOADS_DIR, folder);
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E6);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg|mp4|webm|mov|mp3|wav|ogg|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext || mime) return cb(null, true);
    cb(new Error('File type not supported'));
  }
});

// ── READ entire data ──
app.get('/api/data', (req, res) => {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Error reading data file:', err);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// ── READ a specific section ──
app.get('/api/data/:section', (req, res) => {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    const section = data[req.params.section];
    if (section === undefined) return res.status(404).json({ error: 'Section not found' });
    res.json(section);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read section' });
  }
});

// ── SAVE entire data ──
app.post('/api/data', (req, res) => {
  try {
    const newData = req.body;
    fs.writeFileSync(DATA_FILE, JSON.stringify(newData, null, 2), 'utf8');
    res.json({ success: true, message: 'All data saved successfully' });
  } catch (err) {
    console.error('Error saving data:', err);
    res.status(500).json({ error: 'Failed to save data' });
  }
});

// ── SAVE a specific section ──
app.post('/api/data/:section', (req, res) => {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    data[req.params.section] = req.body;
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    res.json({ success: true, message: `Section "${req.params.section}" saved` });
  } catch (err) {
    console.error('Error saving section:', err);
    res.status(500).json({ error: 'Failed to save section' });
  }
});

// ── UPLOAD single file (images, videos, audio) ──
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const folder = req.body.folder || 'general';
  const fileUrl = `/uploads/${folder}/${req.file.filename}`;
  res.json({
    success: true,
    file: {
      filename: req.file.originalname,
      url: fileUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

// ── UPLOAD multiple files ──
app.post('/api/upload-multiple', upload.array('files', 20), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
  const folder = req.body.folder || 'general';
  const files = req.files.map(f => ({
    filename: f.originalname,
    url: `/uploads/${folder}/${f.filename}`,
    size: f.size,
    mimetype: f.mimetype
  }));
  res.json({ success: true, files });
});

// ── DELETE uploaded file ──
app.delete('/api/upload', (req, res) => {
  const { filepath } = req.body;
  if (!filepath) return res.status(400).json({ error: 'No filepath provided' });
  const fullPath = path.join(__dirname, filepath);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      res.json({ success: true, message: 'File deleted' });
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

app.listen(PORT, () => {
  console.log(`✦ LightCraft API Server running on http://localhost:${PORT}`);
  console.log(`  Data file: ${DATA_FILE}`);
  console.log(`  Uploads directory: ${UPLOADS_DIR}`);
});
