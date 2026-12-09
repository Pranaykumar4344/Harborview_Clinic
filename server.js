if (!process.env.VERCEL) {
  require("dotenv").config();
}

const path = require("path");
const express = require("express");
const connectDB = require("./config/db");

const app = express();
const publicDir = path.join(__dirname, "public");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const session = require("express-session");

app.set("trust proxy", 1);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-me-in-env",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: Boolean(process.env.VERCEL),
    },
  })
);

app.use(express.static(publicDir));

app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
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

if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  connectDB()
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
