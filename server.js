// Never let an unhandled error kill the serverless function; log it instead
process.on("unhandledRejection", (err) => console.error("UNHANDLED REJECTION:", err));
process.on("uncaughtException", (err) => console.error("UNCAUGHT EXCEPTION:", err));

if (!process.env.VERCEL) {
  require("dotenv").config();
}

const path = require("path");
const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const connectDB = require("./config/db");
const seed = require("./config/seed");

const app = express();
const publicDir = path.join(__dirname, "public");

// TEMPORARY: shows which env var NAMES exist (never values). Remove when working.
app.get("/debug-env", (_req, res) => {
  res.json({
    onVercel: Boolean(process.env.VERCEL),
    environment: process.env.VERCEL_ENV,
    hasSessionSecret: Boolean(process.env.SESSION_SECRET),
    hasMongoUri: Boolean(process.env.MONGODB_URI || process.env.MONGO_URI),
    matchingNames: Object.keys(process.env).filter((k) => /SESSION|MONGO|ADMIN/i.test(k)),
  });
});

const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
const sessionSecret = process.env.SESSION_SECRET;

// Collect config problems so they show up as a readable error, not a crash
const configErrors = [];
if (process.env.VERCEL && !sessionSecret) {
  configErrors.push("SESSION_SECRET is not set in Vercel environment variables");
}
if (!mongoUri) {
  configErrors.push("MONGODB_URI (or MONGO_URI) is not set in Vercel environment variables");
}

let sessionStore;
if (mongoUri) {
  try {
    sessionStore = MongoStore.create({
      mongoUrl: mongoUri.trim().replace(/^["']|["']$/g, ""),
      ttl: 14 * 24 * 60 * 60,
    });
  } catch (err) {
    configErrors.push("Bad MongoDB connection string: " + err.message);
  }
}

app.use((req, res, next) => {
  if (configErrors.length) {
    console.error("CONFIG ERROR:", configErrors);
    return res.status(500).json({ error: "Server configuration error", details: configErrors });
  }
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("trust proxy", 1);

app.use(
  session({
    secret: sessionSecret || "local-dev-secret",
    resave: false,
    saveUninitialized: false,
    // Sessions stored in Atlas so login works across serverless instances
    store: sessionStore,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: Boolean(process.env.VERCEL),
      maxAge: 14 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use(express.static(publicDir));

// Connect to DB and seed admin/doctors once per instance
let seedPromise = null;
app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
    if (!seedPromise) {
      seedPromise = seed().catch((err) => {
        seedPromise = null; // retry on next request if it failed
        throw err;
      });
    }
    await seedPromise;
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/doctors", require("./routes/doctors"));
app.use("/api/appointments", require("./routes/appointments"));
app.use("/api/admin", require("./routes/admin"));

const pageRoutes = {
  "/": "index.html",
  "/login": "login.html",
  "/signup": "signup.html",
  "/book": "book.html",
  "/appointments": "appointments.html",
  "/admin": "admin.html",
};

for (const [route, file] of Object.entries(pageRoutes)) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(publicDir, file));
  });
}

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

// Local development only (Vercel uses the exported app)
if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  connectDB()
    .then(() => seed())
    .then(() => {
      app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err);
      process.exit(1);
    });
}

module.exports = app;
