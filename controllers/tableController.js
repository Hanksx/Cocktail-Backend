const express = require('express');
const router = express.Router();
const orderRepository = require('../models/OrderRepository');

/**
 * GET /api/tables/:tableNumber/orders
 * Buscar pedidos de uma mesa específica
 */
router.get('/:tableNumber/orders', async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const { active } = req.query;
    
    let orders;
    if (active === 'true') {
      orders = await orderRepository.findActiveByTable(tableNumber);
    } else {
      orders = await orderRepository.findByTable(tableNumber);
    }

    console.log(`🪑 [API] GET /tables/${tableNumber}/orders - ${orders.length} pedidos encontrados`);
    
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
 * GET /api/tables/:tableNumber/status
 * Verificar status da mesa baseado em pedidos ativos
 */
router.get('/:tableNumber/status', async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const activeOrders = await orderRepository.findActiveByTable(tableNumber);
    
    const status = {
      tableNumber,
      hasActiveOrders: activeOrders.length > 0,
      activeOrdersCount: activeOrders.length,
      orders: activeOrders.map(order => ({
        id: order.id,
        status: order.status,
        total: order.total,
        timestamp: order.timestamp.toISOString(),
        ageInMinutes: order.getAgeInMinutes()
      }))
    };

    console.log(`🪑 [API] GET /tables/${tableNumber}/status - ${activeOrders.length} pedidos ativos`);
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao verificar status da mesa ${req.params.tableNumber}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao verificar status da mesa',
      message: error.message
    });
  }
});

/**
 * POST /api/tables/:tableNumber/orders
 * Criar pedido para uma mesa específica
 */
router.post('/:tableNumber/orders', async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const orderData = {
      ...req.body,
      tableNumber // Forçar o número da mesa pela URL
    };
    
    // Validação básica
    if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Itens do pedido são obrigatórios'
      });
    }

    // Criar pedido
    const order = await orderRepository.create(orderData);
    
    console.log(`✅ [API] POST /tables/${tableNumber}/orders - Pedido criado: ${order.id}`);
    
    // Emitir evento em tempo real
    req.io.emit('order-created', {
      order: order.toJSON(),
      timestamp: new Date().toISOString()
    });

    // Emitir para sala específica da mesa
    req.io.to(`table-${tableNumber}`).emit('table-order-created', {
      order: order.toJSON(),
      tableNumber
    });

    // Emitir evento de atualização de status da mesa
    req.io.emit('table-status-updated', {
      tableNumber,
      hasActiveOrders: true,
      newOrderId: order.id
    });

    res.status(201).json({
      success: true,
      data: order.toJSON(),
      message: 'Pedido criado com sucesso para a mesa'
    });
  } catch (error) {
    console.error(`❌ [API] Erro ao criar pedido para mesa ${req.params.tableNumber}:`, error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar pedido para a mesa',
      message: error.message
    });
  }
});

/**
 * GET /api/tables/summary
 * Resumo de todas as mesas com seus status
 */
router.get('/summary', async (req, res) => {
  try {
    const allOrders = await orderRepository.findAll();
    
    // Agrupar pedidos ativos por mesa
    const tablesSummary = {};
    
    allOrders
      .filter(order => ['pending', 'preparing', 'ready'].includes(order.status))
      .forEach(order => {
        if (order.tableNumber) {
          if (!tablesSummary[order.tableNumber]) {
            tablesSummary[order.tableNumber] = {
              tableNumber: order.tableNumber,
              activeOrders: [],
              totalValue: 0,
              oldestOrderAge: 0
            };
          }
          
          tablesSummary[order.tableNumber].activeOrders.push({
            id: order.id,
            status: order.status,
            total: order.total,
            ageInMinutes: order.getAgeInMinutes()
          });
          
          tablesSummary[order.tableNumber].totalValue += order.total;
          tablesSummary[order.tableNumber].oldestOrderAge = Math.max(
            tablesSummary[order.tableNumber].oldestOrderAge,
            order.getAgeInMinutes()
          );
        }
      });

    const summary = {
      totalActiveTables: Object.keys(tablesSummary).length,
      tables: Object.values(tablesSummary),
      timestamp: new Date().toISOString()
    };

    console.log(`🪑 [API] GET /tables/summary - ${summary.totalActiveTables} mesas ativas`);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('❌ [API] Erro ao gerar resumo das mesas:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar resumo das mesas',
      message: error.message
    });
  }
});

module.exports = router;
