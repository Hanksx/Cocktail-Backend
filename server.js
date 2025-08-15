const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

// Importar controladores
const orderController = require('./controllers/orderController');
const tableController = require('./controllers/tableController');

// Configuração do servidor
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? ["https://monkeybeer.pedetech.com.br", "https://www.pedetech.com.br", "https://pedetech.com.br"]
      : "*", // Em desenvolvimento permite qualquer origem
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
  }
});

// Middlewares
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Adicionar socket.io ao contexto das requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// Rotas da API
app.use('/api/orders', orderController);
app.use('/api/tables', tableController);

// Rota de teste
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Cocktail Manager Backend funcionando!',
    endpoints: {
      orders: '/api/orders',
      tables: '/api/tables',
      health: '/health'
    }
  });
});

// WebSocket - Gerenciamento de conexões em tempo real
io.on('connection', (socket) => {
  console.log(`🔌 [SOCKET] Cliente conectado: ${socket.id}`);
  
  // Entrar em sala específica (ex: admin, mesa-01)
  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`🏠 [SOCKET] Cliente ${socket.id} entrou na sala: ${room}`);
    socket.emit('room-joined', { room, clientId: socket.id });
  });
  
  // Sair de sala
  socket.on('leave-room', (room) => {
    socket.leave(room);
    console.log(`🚪 [SOCKET] Cliente ${socket.id} saiu da sala: ${room}`);
  });
  
  // Evento para teste de conectividade
  socket.on('ping', () => {
    socket.emit('pong', { timestamp: Date.now() });
  });
  
  // Log de desconexão
  socket.on('disconnect', (reason) => {
    console.log(`❌ [SOCKET] Cliente ${socket.id} desconectado. Motivo: ${reason}`);
  });
  
  // Eventos personalizados do sistema
  socket.on('order-update', (data) => {
    console.log(`📋 [SOCKET] Atualização de pedido recebida:`, data);
    // Broadcast para todos os clientes conectados
    io.emit('order-updated', data);
  });
  
  socket.on('table-update', (data) => {
    console.log(`🪑 [SOCKET] Atualização de mesa recebida:`, data);
    // Broadcast para todos os clientes conectados
    io.emit('table-updated', data);
  });
});

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error('❌ [ERROR]', err.stack);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
  });
});

// Rota 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint não encontrado',
    message: `Rota ${req.originalUrl} não existe`
  });
});

// Configuração da porta
const PORT = process.env.PORT || 3002;

// Configuração específica para Railway
if (process.env.RAILWAY_ENVIRONMENT) {
  console.log('🚂 Rodando no Railway');
  console.log(`🌐 Railway Public Domain: ${process.env.RAILWAY_PUBLIC_DOMAIN}`);
  console.log(`🔗 Railway Static URL: ${process.env.RAILWAY_STATIC_URL}`);
}

server.listen(PORT, () => {
  console.log('🚀 ===================================');
  console.log('🍹 Cocktail Manager Backend iniciado!');
  console.log(`🌐 Servidor rodando na porta: ${PORT}`);
  console.log(`📡 Socket.io configurado para tempo real`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Teste: http://localhost:${PORT}/api/test`);
  console.log('🚀 ===================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 [SHUTDOWN] Recebido SIGTERM. Fechando servidor...');
  server.close(() => {
    console.log('✅ [SHUTDOWN] Servidor fechado com sucesso.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 [SHUTDOWN] Recebido SIGINT. Fechando servidor...');
  server.close(() => {
    console.log('✅ [SHUTDOWN] Servidor fechado com sucesso.');
    process.exit(0);
  });
});

module.exports = { app, server, io };
