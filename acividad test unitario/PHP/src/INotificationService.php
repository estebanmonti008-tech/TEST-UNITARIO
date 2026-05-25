<?php

interface INotificationService
{
    /**
     * Envía una confirmación de orden al usuario.
     */
    public function sendConfirmation(int $userId, string $orderId): void;
}
