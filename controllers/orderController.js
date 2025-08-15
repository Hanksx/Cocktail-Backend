const express = require('express');
const router = express.Router();
const orderRepository = require('../models/OrderRepository');

/**
 * GET /api/orders
 * Buscar todos os pedidos
 */
router.get('/', async (req, res) => {
  try {
    const { status, table, today } = req.query;
    let orders;

    if (status) {
      orders = await orderRepository.findByStatus(status);
    } else if (table) {
      orders = await orderRepository.findByTable(table);
    } else if (today === 'true') {
      orders = await orderRepository.findToday();
    } else {
      orders = await orderRepository.findAll();
    }

    console.log(`📋 [API] GET /orders - Retornando ${orders.length} pedidos`);
    res.json({
      success: true,
      data: orders.map(order => order.toJSON()),
      count: orders.length
    });
  } catch (error) {
    console.error('❌ [API] Erro ao buscar pedidos:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar pedidos',
      message: error.message
    });
  }
});

/**
 * GET /api/orders/:id
 * Buscar pedido específico por ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderRepository.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Pedido não encontrado'
      });
    }

    console.log(`📋 [API] GET /orders/${id} - Pedido encontrado`);
    res.json({
      success: true,
      data: order.toJSON()
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao buscar pedido ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar pedido',
      message: error.message
    });
  }
});

/**
 * POST /api/orders
 * Criar novo pedido
 */
router.post('/', async (req, res) => {
  try {
    const orderData = req.body;
    
    // Validação básica
    if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Itens do pedido são obrigatórios'
      });
    }

    // Criar pedido
    const order = await orderRepository.create(orderData);
    
    console.log(`✅ [API] POST /orders - Pedido criado: ${order.id}`);
    
    // Emitir evento em tempo real
    req.io.emit('order-created', {
      order: order.toJSON(),
      timestamp: new Date().toISOString()
    });

    // Emitir para sala específica da mesa (se houver)
    if (order.tableNumber) {
      req.io.to(`table-${order.tableNumber}`).emit('table-order-created', {
        order: order.toJSON(),
        tableNumber: order.tableNumber
      });
    }

    res.status(201).json({
      success: true,
      data: order.toJSON(),
      message: 'Pedido criado com sucesso'
    });
  } catch (error) {
    console.error('❌ [API] Erro ao criar pedido:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar pedido',
      message: error.message
    });
  }
});

/**
 * PATCH /api/orders/:id/status
 * Atualizar status do pedido
 */
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status é obrigatório'
      });
    }

    const order = await orderRepository.updateStatus(id, status);
    
    console.log(`🔄 [API] PATCH /orders/${id}/status - Status alterado para: ${status}`);
    
    // Emitir evento em tempo real
    req.io.emit('order-status-updated', {
      orderId: id,
      status: status,
      order: order.toJSON(),
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: order.toJSON(),
      message: `Status alterado para ${status}`
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao atualizar status do pedido ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar status',
      message: error.message
    });
  }
});

/**
 * PATCH /api/orders/:id/print
 * Incrementar contador de impressão
 */
router.patch('/:id/print', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderRepository.incrementPrintCount(id);
    
    console.log(`🖨️ [API] PATCH /orders/${id}/print - Print count: ${order.printCount}`);
    
    // Emitir evento em tempo real
    req.io.emit('order-printed', {
      orderId: id,
      printCount: order.printCount,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: order.toJSON(),
      message: 'Contador de impressão incrementado'
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao incrementar print count do pedido ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao incrementar contador de impressão',
      message: error.message
    });
  }
});

/**
 * DELETE /api/orders/:id
 * Cancelar pedido
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderRepository.cancel(id);
    
    console.log(`❌ [API] DELETE /orders/${id} - Pedido cancelado`);
    
    // Emitir evento em tempo real
    req.io.emit('order-cancelled', {
      orderId: id,
      order: order.toJSON(),
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: order.toJSON(),
      message: 'Pedido cancelado com sucesso'
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao cancelar pedido ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao cancelar pedido',
      message: error.message
    });
  }
});

/**
 * GET /api/orders/stats/today
 * Obter estatísticas do dia
 */
router.get('/stats/today', async (req, res) => {
  try {
    const stats = await orderRepository.getDayStats();
    
    console.log('📊 [API] GET /orders/stats/today - Estatísticas geradas');
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ [API] Erro ao obter estatísticas:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao obter estatísticas',
      message: error.message
    });
  }
});

/**
 * GET /api/orders/table/:tableNumber
 * Buscar pedidos de uma mesa específica
 */
router.get('/table/:tableNumber', async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const { active } = req.query;
    
    let orders;
    if (active === 'true') {
      orders = await orderRepository.findActiveByTable(tableNumber);
    } else {
      orders = await orderRepository.findByTable(tableNumber);
    }

    console.log(`🪑 [API] GET /orders/table/${tableNumber} - ${orders.length} pedidos encontrados`);
    
    res.json({
      success: true,
      data: orders.map(order => order.toJSON()),
      count: orders.length,
      tableNumber
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao buscar pedidos da mesa ${req.params.tableNumber}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar pedidos da mesa',
      message: error.message
    });
  }
});

/**
 * POST /api/orders/cleanup
 * Limpar pedidos antigos
 */
router.post('/cleanup', async (req, res) => {
  try {
    const cleaned = await orderRepository.cleanOldOrders();
    
    console.log(`🧹 [API] POST /orders/cleanup - ${cleaned} pedidos removidos`);
    
    // Emitir evento em tempo real
    req.io.emit('orders-cleaned', {
      cleaned,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: `${cleaned} pedidos antigos foram removidos`,
      cleaned
    });
  } catch (error) {
    console.error('❌ [API] Erro ao limpar pedidos antigos:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao limpar pedidos antigos',
      message: error.message
    });
  }
});

/**
 * GET /api/orders/export
 * Exportar todos os dados
 */
router.get('/export', async (req, res) => {
  try {
    const exportData = await orderRepository.export();
    
    console.log('📥 [API] GET /orders/export - Dados exportados');
    
    res.json({
      success: true,
      data: exportData
    });
  } catch (error) {
    console.error('❌ [API] Erro ao exportar dados:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao exportar dados',
      message: error.message
    });
  }
});

/**
 * POST /api/orders/import
 * Importar dados
 */
router.post('/import', async (req, res) => {
  try {
    const importData = req.body;
    const imported = await orderRepository.import(importData);
    
    console.log(`📤 [API] POST /orders/import - ${imported} pedidos importados`);
    
    // Emitir evento em tempo real
    req.io.emit('orders-imported', {
      imported,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: `${imported} pedidos foram importados`,
      imported
    });
  } catch (error) {
    console.error('❌ [API] Erro ao importar dados:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao importar dados',
      message: error.message
    });
  }
});

module.exports = router;
