<?php

interface IInventoryRepository
{
    /**
     * Retorna el stock disponible para un producto.
     */
    public function getStock(int $productId): int;

    /**
     * Reduce el stock de un producto en la cantidad indicada.
     */
    public function decreaseStock(int $productId, int $quantity): void;
}
