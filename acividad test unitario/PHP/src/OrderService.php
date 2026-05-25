<?php

class OrderService
{
    private static int $orderCounter = 0;

    public function __construct(
        private IInventoryRepository $inventory,
        private INotificationService $notifications
    ) {}

    /**
     * Crea una orden para el usuario.
     *
     * @throws \InvalidArgumentException   si quantity <= 0
     * @throws InsufficientStockException  si no hay stock suficiente
     */
    public function placeOrder(int $userId, int $productId, int $quantity): array
    {
        // Validar cantidad
        if ($quantity <= 0) {
            throw new \InvalidArgumentException('La cantidad debe ser mayor que 0.');
        }

        // Consultar stock
        $stock = $this->inventory->getStock($productId);

        if ($stock < $quantity) {
            throw new InsufficientStockException(
                "Stock insuficiente para el producto $productId. Disponible: $stock, solicitado: $quantity."
            );
        }

        // Reducir stock y notificar
        $this->inventory->decreaseStock($productId, $quantity);

        $orderId = 'ORD-' . (++self::$orderCounter);

        $this->notifications->sendConfirmation($userId, $orderId);

        return [
            'orderId'   => $orderId,
            'userId'    => $userId,
            'productId' => $productId,
            'quantity'  => $quantity,
            'status'    => 'confirmed',
        ];
    }
}
