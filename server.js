const { createServer: createHttpsServer } = require('https');
const { createServer: createHttpServer } = require('http');
const { readFileSync } = require('fs');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = Number(process.env.PORT) || 3000;

const sslKeyPath = process.env.SSL_KEY_PATH;
const sslCertPath = process.env.SSL_CERT_PATH;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const isHttps = Boolean(sslKeyPath && sslCertPath);

  const requestListener = async (req, res) => {
    const parsedUrl = parse(req.url, true);
    await handle(req, res, parsedUrl);
  };

  const httpServer = isHttps
    ? createHttpsServer(
        { key: readFileSync(sslKeyPath), cert: readFileSync(sslCertPath) },
        requestListener
      )
    : createHttpServer(requestListener);

  const io = new Server(httpServer);

  io.on('connection', (socket) => {
    console.log('[Server] Client connected:', socket.id);

    socket.on('join-room', (room) => {
      console.log('[Server] Client', socket.id, 'joining room:', room);
      const roomSize = io.sockets.adapter.rooms.get(room)?.size || 0;
      console.log('[Server] Room', room, 'size before join:', roomSize);
      socket.join(room);
      socket.to(room).emit('peer-joined', socket.id);
      console.log('[Server] Emitted peer-joined to room:', room);
    });

    socket.on('leave-room', (room) => {
      console.log('[Server] Client', socket.id, 'leaving room:', room);
      socket.leave(room);
      socket.to(room).emit('peer-left', socket.id);
    });

    socket.on('signal', ({ room, data }) => {
      console.log('[Server] Signal from', socket.id, 'to room', room, 'type:', data.type);
      socket.to(room).emit('signal', data);
    });

    socket.on('disconnect', () => {
      console.log('[Server] Client disconnected:', socket.id);
    });
  });

  httpServer.listen(port, hostname, () => {
    const scheme = isHttps ? 'https' : 'http';
    console.log(`> Ready on ${scheme}://${hostname}:${port}`);
  });
});
