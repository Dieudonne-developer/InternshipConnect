const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const http = require("http");
const socketIo = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Socket.IO authentication middleware
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication error: Token not provided"));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret");
    const user = await User.findById(decoded.userId);
    if (!user || user.accountStatus !== "Approved") {
      return next(new Error("Authentication error: Invalid user or account not approved"));
    }
    socket.user = user; // Attach user object to socket
    next();
  } catch (err) {
    return next(new Error("Authentication error: Invalid token"));
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting (tuned to avoid blocking legitimate flows in dev)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV !== 'production' ? 1000 : 100, // relax in development
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Always skip preflight
    if (req.method === 'OPTIONS') return true;

    // In development, skip common high-traffic endpoints
    if (process.env.NODE_ENV !== 'production') {
      if (
        req.path === '/api/auth/login' ||
        req.path === '/api/auth/refresh' ||
        (req.method === 'POST' && req.path === '/api/internships') ||
        req.path.startsWith('/api/upload/')
      ) {
        return true;
      }
    }
    return false;
  }
});
app.use((req, res, next) => {
  // Apply limiter only to API routes
  if (req.path && req.path.startsWith('/api/')) {
    return limiter(req, res, next);
  }
  next();
});

// Database connection
const defaultUri = "mongodb://127.0.0.1:27017/internship-connect"; // prefer IPv4 loopback
const mongoUri = process.env.MONGODB_URI || defaultUri;
mongoose.connect(mongoUri)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB connection error:", err));

// Verify SMTP on startup (once) to surface config issues early
try {
  const { sendEmail } = require('./utils/mailer');
  const host = process.env.EMAIL_HOST;
  const user = process.env.EMAIL_USER;
  if (host && user) {
    // Do a noop send to verify transporter (won't actually send if log-only mode)
    sendEmail({ to: user, subject: 'SMTP self-check', text: 'SMTP configured.' })
      .then(() => console.log('SMTP check: transporter configured'))
      .catch((e) => console.error('SMTP check failed:', e.message));
  } else {
    console.warn('SMTP not fully configured (EMAIL_HOST/EMAIL_USER missing). Emails will be logged only.');
  }
} catch (e) {
  console.error('SMTP init error:', e.message);
}

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id, "User ID:", socket.user._id);
  
  // Join user's personal room
  socket.join(`user_${socket.user._id}`);
  console.log(`User ${socket.user._id} joined room user_${socket.user._id}`);

  socket.on("join-room", (room) => {
    socket.join(room);
    console.log(`User ${socket.user._id} joined room ${room}`);
  });
  
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id, "User ID:", socket.user._id);
  });
});

// Make io accessible to routes
app.set("io", io);

// Routes
app.use("/api/health", require("./routes/health"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/students", require("./routes/students"));
app.use("/api/companies", require("./routes/companies"));
app.use("/api/schools", require("./routes/schools"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/internships", require("./routes/internships"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/matching", require("./routes/matching"));
app.use("/api/notifications", require("./routes/notifications").router);
app.use("/api/messages", require("./routes/messages"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/public", require("./routes/public"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "production" ? {} : err.message
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app, io };


