const Order = require('./Order');

/**
 * Repositório para gerenciar pedidos em memória
 * Em produção, substituir por database real (PostgreSQL, MongoDB, etc.)
 */
class OrderRepository {
  constructor() {
    this.orders = new Map();
    this.orderCounter = 1;
  }

  /**
   * Criar novo pedido
   */
  async create(orderData) {
    const order = new Order(orderData);
    
    if (!order.isValid()) {
      throw new Error('Dados do pedido inválidos');
    }

    this.orders.set(order.id, order);
    console.log(`📝 [REPO] Pedido criado: ${order.id} | Mesa: ${order.tableNumber || 'N/A'}`);
    
    return order;
  }

  /**
   * Buscar pedido por ID
   */
  async findById(id) {
    const order = this.orders.get(id);
    return order || null;
  }

  /**
   * Buscar todos os pedidos
   */
  async findAll() {
    return Array.from(this.orders.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Buscar pedidos por status
   */
  async findByStatus(status) {
    const allOrders = await this.findAll();
    return allOrders.filter(order => order.status === status);
  }

  /**
   * Buscar pedidos por mesa
   */
  async findByTable(tableNumber) {
    const allOrders = await this.findAll();
    return allOrders.filter(order => order.tableNumber === tableNumber);
  }

  /**
   * Buscar pedidos ativos de uma mesa
   */
  async findActiveByTable(tableNumber) {
    const tableOrders = await this.findByTable(tableNumber);
    return tableOrders.filter(order => 
      ['pending', 'preparing', 'ready'].includes(order.status)
    );
  }

  /**
   * Buscar pedidos do dia
   */
  async findToday() {
    const allOrders = await this.findAll();
    return allOrders.filter(order => order.isToday());
  }

  /**
   * Atualizar pedido
   */
  async update(id, updateData) {
    const order = this.orders.get(id);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }

    // Atualizar propriedades permitidas
    const allowedUpdates = ['status', 'notes', 'printCount'];
    for (const key of allowedUpdates) {
      if (updateData.hasOwnProperty(key)) {
        order[key] = updateData[key];
      }
    }

    // Recalcular total se itens foram alterados
    if (updateData.items) {
      order.items = updateData.items;
      order.updateTotal();
    }

    console.log(`✏️ [REPO] Pedido atualizado: ${id}`);
    return order;
  }

  /**
   * Atualizar status do pedido
   */
  async updateStatus(id, newStatus) {
    const order = this.orders.get(id);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }

    order.updateStatus(newStatus);
    console.log(`🔄 [REPO] Status do pedido ${id} alterado para: ${newStatus}`);
    
    return order;
  }

  /**
   * Cancelar pedido
   */
  async cancel(id) {
    const order = this.orders.get(id);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }

    order.cancel();
    console.log(`❌ [REPO] Pedido ${id} cancelado`);
    
    return order;
  }

  /**
   * Incrementar contador de impressão
   */
  async incrementPrintCount(id) {
    const order = this.orders.get(id);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }

    order.incrementPrintCount();
    console.log(`🖨️ [REPO] Print count do pedido ${id}: ${order.printCount}`);
    
    return order;
  }

  /**
   * Deletar pedido (use com cuidado)
   */
  async delete(id) {
    const deleted = this.orders.delete(id);
    if (deleted) {
      console.log(`🗑️ [REPO] Pedido ${id} deletado`);
    }
    return deleted;
  }

  /**
   * Limpar pedidos antigos (mais de 24h e finalizados)
   */
  async cleanOldOrders() {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    let cleaned = 0;

    for (const [id, order] of this.orders.entries()) {
      if (order.timestamp < oneDayAgo && 
          ['served', 'cancelled'].includes(order.status)) {
        this.orders.delete(id);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`🧹 [REPO] ${cleaned} pedidos antigos removidos`);
    }

    return cleaned;
  }

  /**
   * Obter estatísticas do dia
   */
  async getDayStats() {
    const todayOrders = await this.findToday();
    
    const totalOrders = todayOrders.length;
    const totalRevenue = todayOrders
      .filter(order => order.status === 'served')
      .reduce((sum, order) => sum + order.total, 0);

    const ordersByStatus = {
      pending: 0,
      preparing: 0,
      ready: 0,
      served: 0,
      cancelled: 0
    };

    todayOrders.forEach(order => {
      ordersByStatus[order.status]++;
    });

    return {
      totalOrders,
      totalRevenue,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      ordersByStatus
    };
  }

  /**
   * Obter contagem total de pedidos
   */
  async getCount() {
    return this.orders.size;
  }

  /**
   * Verificar se existe pedido com ID
   */
  async exists(id) {
    return this.orders.has(id);
  }

  /**
   * Exportar todos os dados (para backup)
   */
  async export() {
    const orders = await this.findAll();
    return {
      orders: orders.map(order => order.toJSON()),
      metadata: {
        totalOrders: orders.length,
        exportedAt: new Date().toISOString(),
        orderCounter: this.orderCounter
      }
    };
  }

  /**
   * Importar dados (para restore)
   */
  async import(data) {
    if (!data.orders || !Array.isArray(data.orders)) {
      throw new Error('Dados de importação inválidos');
    }

    this.orders.clear();
    let imported = 0;

    for (const orderData of data.orders) {
      try {
        const order = Order.fromJSON(orderData);
        this.orders.set(order.id, order);
        imported++;
      } catch (error) {
        console.error(`❌ [REPO] Erro ao importar pedido ${orderData.id}:`, error.message);
      }
    }

    if (data.metadata && data.metadata.orderCounter) {
      this.orderCounter = data.metadata.orderCounter;
    }

    console.log(`📥 [REPO] ${imported} pedidos importados com sucesso`);
    return imported;
  }
}

// Instância singleton
const orderRepository = new OrderRepository();

module.exports = orderRepository;
