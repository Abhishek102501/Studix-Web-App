require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const { connectDB, getMongoDBStatus } = require('./config/database');
const { connectRedis, isRedisReady, getPubClient, getSubClient } = require('./config/redis');
const { initSockets } = require('./sockets/index');

const messagesRouter = require('./routes/messages');
const notesRouter = require('./routes/notes');
const roomsRouter = require('./routes/rooms');
const usersRouter = require('./routes/users');
const aiRouter = require('./routes/ai');

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Support multiple comma-separated frontend origins.
const allowedOrigins = CLIENT_ORIGIN.split(',').map(origin => origin.trim());

const app = express();

// Helmet security headers — allow popups for Firebase OAuth (Google sign-in).
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginOpenerPolicy: {
    policy: 'same-origin-allow-popups',
  },
}));

// Restrict HTTP CORS to configured frontend origins.
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests without an Origin header (e.g. server-to-server).
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware.
app.use((req, _res, next) => {
  const start = Date.now();

  req.on('end', () => {
    const duration = Date.now() - start;

    if (duration > 1000) {
      console.warn(`🐢 SLOW REQUEST: ${req.method} ${req.url} took ${duration}ms`);
    } else {
      console.log(`📡 ${req.method} ${req.url} - ${duration}ms`);
    }
  });

  next();
});

// Health check for Render.
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    pid: process.pid,
    redis: isRedisReady(),
    mongodb: getMongoDBStatus(),
    timestamp: new Date().toISOString(),
  });
});

// API routes.
app.use('/api/messages', messagesRouter);
app.use('/api/notes', notesRouter);
app.use('/api/rooms', roomsRouter);
app.use('/api/users', usersRouter);
app.use('/api/ai', aiRouter);

// Serve frontend React SPA if client build exists.
const clientDistPath = path.resolve(__dirname, '../client/dist');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/health') &&
      !req.path.startsWith('/socket.io')
    ) {
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    }

    next();
  });
}

// 404 handler.
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// HTTP and Socket.IO server.
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 20000,
  pingInterval: 25000,
  maxHttpBufferSize: 1e6,
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: false,
  },
});

app.set('io', io);

// Start backend.
async function start() {
  console.log('🏁 Starting Studix Server...');

  console.log('⏳ Connecting to MongoDB...');

  try {
    await connectDB();
  } catch (err) {
    console.warn(
      '⚠️ Server proceeding without blocking MongoDB (retrying in background)...'
    );
  }

  console.log('⏳ Initializing Redis...');

  await connectRedis();

  if (isRedisReady()) {
    const { createAdapter } = require('@socket.io/redis-adapter');

    io.adapter(createAdapter(getPubClient(), getSubClient()));

    console.log('✅ Socket.IO Redis adapter enabled');
  } else {
    console.log('⚡ Socket.IO using in-memory adapter');
  }

  console.log('⏳ Initializing Socket handlers...');

  initSockets(io);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `🚀 Studix Server [PID: ${process.pid}] is LIVE on port ${PORT}`
    );
    console.log(`   Client origins: ${allowedOrigins.join(', ')}`);
    console.log(`   Health: http://127.0.0.1:${PORT}/health`);
  });
}

// Graceful shutdown.
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

async function gracefulShutdown(signal) {
  console.log(`\n[${signal}] Shutting down gracefully...`);

  httpServer.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 5000);
}

// Process-level error handlers.
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

start();