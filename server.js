require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo').default || require('connect-mongo');
const path = require('path');
const connectDB = require('./config/db');
const seed = require('./config/seed');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function start() {
  await connectDB();
  await seed();

  /* Login sessions are stored in Atlas; the browser only keeps an httpOnly cookie. */
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev_secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 }
  }));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/doctors', require('./routes/doctors'));
  app.use('/api/appointments', require('./routes/appointments'));
  app.use('/api/admin', require('./routes/admin'));

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  });

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Harborview running at http://localhost:${port}`));
}

start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
