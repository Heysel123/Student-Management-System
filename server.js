require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Student = require('./models/Student');
const studentRoutes = require('./routes/studentRoutes');
const compression = require('compression');

const logger = require('./middleware/logger');
const auth = require('./middleware/auth');
const role = require('./middleware/role');
const errorHandler = require('./middleware/errorHandler');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authMiddleware = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(helmet());
app.use(compression());
const PORT = process.env.PORT || 3443;

// ---------- EJS configuration ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ---------- Static files and body parsers (once, before routes) ----------
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// ---------- EJS pages ----------
app.get('/', (req, res) => {
  const student = { name: 'Juan Dela Cruz', course: 'BSIT', year: 1 };
  res.render('index', { student });
});

app.get('/dashboard', async (req, res, next) => {
  try {
    const student = { name: 'Juan Dela Cruz', course: 'BSIT', year: 1 };
    const totalStudents = await Student.countDocuments();
    res.render('dashboard', { student, totalStudents });
  } catch (error) {
    next(error);
  }
});

// ---------- Step 9: database test route ----------
app.get('/test-db', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    database: mongoose.connection.name || null,
    connected
  });
});

// ---------- Step 12: student page (reads MongoDB) ----------
// MUST be ABOVE the /students router mount
app.get('/students/view', async (req, res, next) => {
  try {
    const students = await Student.find().lean();
    res.render('student', { students });
  } catch (error) {
    next(error);
  }
});

// ---------- Existing authentication kept on the /students API ----------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' }
});

// Public demo token endpoint
if (process.env.ENABLE_DEMO_TOKEN === 'true') {
  app.use('/auth', authRoutes);
}

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Student Management API is running.'
  });
});

// Rate limit, then JWT check, then student routes
app.use('/students', apiLimiter, authMiddleware, studentRoutes);

// ---------- 404 and error handlers (AFTER all routes) ----------
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});
app.use(errorHandler);

// ---------- Step 9: single startup block ----------
const startServer = async () => {
  try {
    await connectDB();
    await Student.init(); // Wait for model indexes in this lab.
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
};
startServer();
