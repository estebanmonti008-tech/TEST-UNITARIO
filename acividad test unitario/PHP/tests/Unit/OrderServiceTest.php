<?php

use PHPUnit\Framework\TestCase;
use PHPUnit\Framework\MockObject\MockObject;

class OrderServiceTest extends TestCase
{
    private MockObject $inventoryMock;
    private MockObject $notificationMock;
    private OrderService $service;

    protected function setUp(): void
    {
        /** @var IInventoryRepository&MockObject $inventoryMock */
        $inventoryMock = $this->createMock(IInventoryRepository::class);

        /** @var INotificationService&MockObject $notificationMock */
        $notificationMock = $this->createMock(INotificationService::class);

        $this->inventoryMock    = $inventoryMock;
        $this->notificationMock = $notificationMock;
        $this->service          = new OrderService($inventoryMock, $notificationMock);
    }

    // ─── Test 1 ───────────────────────────────────────────────────────────────
    // Orden válida: debe reducir stock, notificar y retornar la orden confirmada.

    public function test_placeOrder_ValidOrder_DecreasesStockAndSendsNotification(): void
    {
        // Arrange
        $this->inventoryMock
            ->method('getStock')
            ->with(42)
            ->willReturn(10);

        $this->inventoryMock
            ->expects($this->once())        // decreaseStock debe llamarse exactamente 1 vez
            ->method('decreaseStock')
            ->with(42, 3);

        $this->notificationMock
            ->expects($this->once())        // sendConfirmation debe llamarse exactamente 1 vez
            ->method('sendConfirmation');

        // Act
        $order = $this->service->placeOrder(userId: 1, productId: 42, quantity: 3);

        // Assert
        $this->assertEquals('confirmed', $order['status']);
        $this->assertEquals(1,  $order['userId']);
        $this->assertEquals(42, $order['productId']);
        $this->assertEquals(3,  $order['quantity']);
        $this->assertNotEmpty($order['orderId']);
    }

    // ─── Test 2 ───────────────────────────────────────────────────────────────
    // Stock insuficiente: debe lanzar excepción y NUNCA llamar a decreaseStock.

    public function test_placeOrder_InsufficientStock_ThrowsException(): void
    {
        // Arrange
        $this->inventoryMock
            ->method('getStock')
            ->willReturn(2);                // solo hay 2 unidades

        $this->inventoryMock
            ->expects($this->never())       // no debe tocar el inventario
            ->method('decreaseStock');

        // Assert + Act
        $this->expectException(InsufficientStockException::class);

        $this->service->placeOrder(userId: 1, productId: 42, quantity: 5); // pide 5
    }

    // ─── Test 3 ───────────────────────────────────────────────────────────────
    // Cantidad inválida (≤ 0): debe lanzar excepción antes de consultar el stock.

    public function test_placeOrder_InvalidQuantity_ThrowsException(): void
    {
        // getStock no debe llamarse si la cantidad es inválida
        $this->inventoryMock
            ->expects($this->never())
            ->method('getStock');

        $this->expectException(\InvalidArgumentException::class);

        $this->service->placeOrder(userId: 1, productId: 42, quantity: 0);
    }

    // ─── Test 4 ───────────────────────────────────────────────────────────────
    // Éxito: sendConfirmation se llama exactamente una vez con los argumentos correctos.

    public function test_placeOrder_OnSuccess_NotificationServiceCalledOnce(): void
    {
        // Arrange
        $this->inventoryMock
            ->method('getStock')
            ->willReturn(10);

        $this->inventoryMock
            ->method('decreaseStock');

        $this->notificationMock
            ->expects($this->once())
            ->method('sendConfirmation')
            ->with(
                $this->equalTo(7),              // userId
                $this->stringStartsWith('ORD-') // orderId tiene el formato esperado
            );

        // Act
        $this->service->placeOrder(userId: 7, productId: 99, quantity: 1);
    }
}
