/**
 * Error personalizado para stock insuficiente.
 * Permite identificarlo con instanceof en los tests y en el código cliente.
 */
class InsufficientStockError extends Error {
  constructor(productId, requested, available) {
    super(
      `Stock insuficiente para el producto ${productId}: ` +
      `solicitado ${requested}, disponible ${available}.`
    );
    this.name = 'InsufficientStockError';
  }
}

/**
 * OrderService
 *
 * Depende de dos interfaces inyectadas por constructor:
 *   - IInventoryRepository  { getStock(productId), decreaseStock(productId, quantity) }
 *   - INotificationService  { sendConfirmation(userId, orderId) }
 */
class OrderService {
  constructor(inventoryRepository, notificationService) {
    this.inventory     = inventoryRepository;
    this.notification  = notificationService;
    this._nextOrderId  = 1;           // contador simple para generar orderId en tests
  }

  /**
   * Crea una orden para el usuario.
   * @param {string|number} userId
   * @param {string|number} productId
   * @param {number}        quantity
   * @returns {{ orderId, userId, productId, quantity, status: 'confirmed' }}
   */
  async placeOrder(userId, productId, quantity) {
    // 1. Validar cantidad
    if (quantity <= 0) {
      throw new Error('La cantidad debe ser mayor que cero.');
    }

    // 2. Consultar stock
    const stock = await this.inventory.getStock(productId);

    // 3. Verificar stock suficiente
    if (stock < quantity) {
      throw new InsufficientStockError(productId, quantity, stock);
    }

    // 4. Reducir stock
    await this.inventory.decreaseStock(productId, quantity);

    // 5. Generar orden
    const orderId = this._nextOrderId++;

    // 6. Enviar notificación
    await this.notification.sendConfirmation(userId, orderId);

    // 7. Retornar objeto orden
    return { orderId, userId, productId, quantity, status: 'confirmed' };
  }
}

module.exports = { OrderService, InsufficientStockError };
