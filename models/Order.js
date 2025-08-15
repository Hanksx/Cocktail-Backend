const { v4: uuidv4 } = require('uuid');

/**
 * Modelo de Pedido compatível com a interface Order do frontend
 * Mantém todas as propriedades e tipos da interface original
 */
class Order {
  constructor(data = {}) {
    this.id = data.id || this.generateOrderId();
    this.tableNumber = data.tableNumber || undefined;
    this.customerName = data.customerName || undefined;
    this.items = data.items || [];
    this.status = data.status || 'pending';
    this.timestamp = data.timestamp ? new Date(data.timestamp) : new Date();
    this.total = data.total || this.calculateTotal();
    this.notes = data.notes || undefined;
    this.printCount = data.printCount || 0;
  }

  /**
   * Gerar ID único para pedido (compatível com o formato atual)
   * Formato: DDMMCCC (dia, mês, contador)
   */
  generateOrderId() {
    const now = new Date();
    const day = now.getDate().toString().padStart(2, '0');
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    
    // Usar timestamp para garantir unicidade em ambiente distribuído
    const timestamp = Date.now().toString().slice(-6);
    return `${day}${month}${timestamp}`;
  }

  /**
   * Calcular total do pedido baseado nos itens
   */
  calculateTotal() {
    if (!this.items || !Array.isArray(this.items)) {
      return 0;
    }
    
    return this.items.reduce((total, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      return total + (price * quantity);
    }, 0);
  }

  /**
   * Atualizar total do pedido
   */
  updateTotal() {
    this.total = this.calculateTotal();
    return this.total;
  }

  /**
   * Validar se o pedido é válido
   */
  isValid() {
    return !!(
      this.id &&
      this.items &&
      Array.isArray(this.items) &&
      this.items.length > 0 &&
      this.status &&
      ['pending', 'preparing', 'ready', 'served', 'cancelled'].includes(this.status)
    );
  }

  /**
   * Converter para JSON serializável
   */
  toJSON() {
    return {
      id: this.id,
      tableNumber: this.tableNumber,
      customerName: this.customerName,
      items: this.items,
      status: this.status,
      timestamp: this.timestamp.toISOString(),
      total: this.total,
      notes: this.notes,
      printCount: this.printCount
    };
  }

  /**
   * Criar instância a partir de dados JSON
   */
  static fromJSON(data) {
    return new Order({
      ...data,
      timestamp: data.timestamp ? new Date(data.timestamp) : new Date()
    });
  }

  /**
   * Atualizar status do pedido
   */
  updateStatus(newStatus) {
    const validStatuses = ['pending', 'preparing', 'ready', 'served', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Status inválido: ${newStatus}`);
    }
    
    this.status = newStatus;
    return this;
  }

  /**
   * Incrementar contador de impressão
   */
  incrementPrintCount() {
    this.printCount = (this.printCount || 0) + 1;
    return this.printCount;
  }

  /**
   * Verificar se o pedido pode ser cancelado
   */
  canBeCancelled() {
    return this.status !== 'served';
  }

  /**
   * Cancelar pedido
   */
  cancel() {
    if (!this.canBeCancelled()) {
      throw new Error('Pedido já foi servido e não pode ser cancelado');
    }
    
    this.status = 'cancelled';
    return this;
  }

  /**
   * Obter tempo desde criação em minutos
   */
  getAgeInMinutes() {
    const now = new Date();
    const diffMs = now.getTime() - this.timestamp.getTime();
    return Math.floor(diffMs / (1000 * 60));
  }

  /**
   * Verificar se é um pedido do dia atual
   */
  isToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const orderDate = new Date(this.timestamp);
    orderDate.setHours(0, 0, 0, 0);
    
    return today.getTime() === orderDate.getTime();
  }
}

module.exports = Order;
