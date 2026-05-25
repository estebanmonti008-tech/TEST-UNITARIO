<?php

class StringHelper
{
    /**
     * Trunca el texto a maxLength caracteres y agrega el sufijo si fue cortado.
     *
     * @throws \InvalidArgumentException si maxLength es 0 o negativo
     */
    public function truncate(string $text, int $maxLength, string $suffix = '...'): string
    {
        if ($maxLength <= 0) {
            throw new \InvalidArgumentException('maxLength debe ser mayor que 0.');
        }

        if (mb_strlen($text) <= $maxLength) {
            return $text;
        }

        return mb_substr($text, 0, $maxLength) . $suffix;
    }

    /**
     * Convierte un texto a formato slug para URLs.
     * Ejemplo: "¡Hola Mundo! 2024" → "hola-mundo-2024"
     */
    public function toSlug(string $text): string
    {
        // Convertir a minúsculas
        $text = mb_strtolower($text, 'UTF-8');

        // Reemplazar caracteres acentuados por su equivalente ASCII
        $text = str_replace(
            ['á','é','í','ó','ú','ü','ñ','à','è','ì','ò','ù','â','ê','î','ô','û'],
            ['a','e','i','o','u','u','n','a','e','i','o','u','a','e','i','o','u'],
            $text
        );

        // Reemplazar espacios (y múltiples espacios) por guiones
        $text = preg_replace('/\s+/', '-', $text);

        // Eliminar todo lo que no sea letra, número o guión
        $text = preg_replace('/[^a-z0-9\-]/', '', $text);

        // Eliminar guiones duplicados que puedan haber quedado
        $text = preg_replace('/-+/', '-', $text);

        // Eliminar guiones al inicio y al final
        return trim($text, '-');
    }

    /**
     * Cuenta el número de palabras en el texto.
     * Maneja espacios múltiples. Texto vacío o solo espacios → 0.
     */
    public function countWords(string $text): int
    {
        $text = trim($text);

        if ($text === '') {
            return 0;
        }

        // preg_split divide por uno o más espacios/tabs/saltos de línea
        $words = preg_split('/\s+/', $text);

        return count($words);
    }
}
