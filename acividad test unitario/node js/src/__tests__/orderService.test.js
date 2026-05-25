const { OrderService, InsufficientStockError } = require('../orderService');

// ─── Mocks de las dependencias ───────────────────────────────────────────────
// Simulan IInventoryRepository e INotificationService sin implementación real.

const mockInventory = {
  getStock:      jest.fn(),
  decreaseStock: jest.fn(),
};

const mockNotification = {
  sendConfirmation: jest.fn(),
};

// ─── Suite principal ──────────────────────────────────────────────────────────
describe('OrderService', () => {

  let service;

  beforeEach(() => {
    jest.clearAllMocks();                          // limpia historial entre tests
    mockInventory.decreaseStock.mockResolvedValue(undefined);
    mockNotification.sendConfirmation.mockResolvedValue(undefined);
    service = new OrderService(mockInventory, mockNotification);
  });

  // ── Test 1 ──────────────────────────────────────────────────────────────────
  it('placeOrder_ValidOrder_DecreasesStockAndSendsNotification', async () => {
    // Arrange
    mockInventory.getStock.mockResolvedValue(10);

    // Act
    const order = await service.placeOrder('user-1', 'prod-A', 3);

    // Assert — orden retornada correctamente
    expect(order).toMatchObject({
      userId:    'user-1',
      productId: 'prod-A',
      quantity:  3,
      status:    'confirmed',
    });
    expect(typeof order.orderId).toBe('number');

    // Assert — stock reducido con los argumentos correctos
    expect(mockInventory.decreaseStock).toHaveBeenCalledWith('prod-A', 3);
    expect(mockInventory.decreaseStock).toHaveBeenCalledTimes(1);
  });

  // ── Test 2 ──────────────────────────────────────────────────────────────────
  it('placeOrder_InsufficientStock_ThrowsException', async () => {
    // Arrange — solo hay 2 unidades pero se piden 5
    mockInventory.getStock.mockResolvedValue(2);

    // Act & Assert — debe lanzar InsufficientStockError
    await expect(service.placeOrder('user-1', 'prod-A', 5))
      .rejects
      .toThrow(InsufficientStockError);

    // decreaseStock NUNCA debe llamarse si no hay stock suficiente
    expect(mockInventory.decreaseStock).not.toHaveBeenCalled();
  });

  // ── Test 3 ──────────────────────────────────────────────────────────────────
  it('placeOrder_InvalidQuantity_ThrowsException', async () => {
    // Arrange — cantidad 0
    await expect(service.placeOrder('user-1', 'prod-A', 0))
      .rejects
      .toThrow('La cantidad debe ser mayor que cero.');

    // Arrange — cantidad negativa
    await expect(service.placeOrder('user-1', 'prod-A', -2))
      .rejects
      .toThrow('La cantidad debe ser mayor que cero.');

    // Ni getStock ni decreaseStock deben haberse llamado
    expect(mockInventory.getStock).not.toHaveBeenCalled();
    expect(mockInventory.decreaseStock).not.toHaveBeenCalled();
  });

  // ── Test 4 ──────────────────────────────────────────────────────────────────
  it('placeOrder_OnSuccess_NotificationServiceCalledOnce', async () => {
    // Arrange
    mockInventory.getStock.mockResolvedValue(10);

    // Act
    const order = await service.placeOrder('user-42', 'prod-B', 1);

    // Assert — sendConfirmation llamado exactamente una vez con los args correctos
    expect(mockNotification.sendConfirmation).toHaveBeenCalledTimes(1);
    expect(mockNotification.sendConfirmation).toHaveBeenCalledWith('user-42', order.orderId);
  });

  // ── Tests extra de borde ────────────────────────────────────────────────────
  describe('casos borde adicionales', () => {

    it('lanza InsufficientStockError con mensaje descriptivo cuando stock es 0', async () => {
      mockInventory.getStock.mockResolvedValue(0);

      await expect(service.placeOrder('user-1', 'prod-X', 1))
        .rejects
        .toThrow('Stock insuficiente para el producto prod-X');
    });

    it('acepta exactamente el stock disponible (caso límite)', async () => {
      // Arrange — stock == quantity
      mockInventory.getStock.mockResolvedValue(5);

      // Act
      const order = await service.placeOrder('user-1', 'prod-A', 5);

      // Assert — debe funcionar sin error
      expect(order.status).toBe('confirmed');
      expect(mockInventory.decreaseStock).toHaveBeenCalledWith('prod-A', 5);
    });

  });

});
