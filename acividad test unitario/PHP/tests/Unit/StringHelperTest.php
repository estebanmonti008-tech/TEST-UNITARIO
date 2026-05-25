<?php

use PHPUnit\Framework\TestCase;

class StringHelperTest extends TestCase
{
    private StringHelper $helper;

    protected function setUp(): void
    {
        $this->helper = new StringHelper();
    }

    // ─────────────────────────────────────────────
    // truncate()
    // ─────────────────────────────────────────────

    public function test_truncate_returns_original_when_text_fits(): void
    {
        // El texto tiene exactamente maxLength caracteres → no se corta
        $result = $this->helper->truncate('Hola', 4);
        $this->assertEquals('Hola', $result);
    }

    public function test_truncate_cuts_and_adds_suffix(): void
    {
        $result = $this->helper->truncate('Hola Mundo', 4);
        $this->assertEquals('Hola...', $result);
    }

    public function test_truncate_uses_custom_suffix(): void
    {
        $result = $this->helper->truncate('Hola Mundo', 4, ' [más]');
        $this->assertEquals('Hola [más]', $result);
    }

    public function test_truncate_throws_on_zero_max_length(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->helper->truncate('Hola', 0);
    }

    public function test_truncate_throws_on_negative_max_length(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->helper->truncate('Hola', -5);
    }

    // ─────────────────────────────────────────────
    // toSlug()
    // ─────────────────────────────────────────────

    public function test_to_slug_converts_basic_text(): void
    {
        $result = $this->helper->toSlug('Hola Mundo');
        $this->assertEquals('hola-mundo', $result);
    }

    public function test_to_slug_removes_special_characters(): void
    {
        // El ejemplo del enunciado
        $result = $this->helper->toSlug('¡Hola Mundo! 2024');
        $this->assertEquals('hola-mundo-2024', $result);
    }

    public function test_to_slug_handles_accented_characters(): void
    {
        $result = $this->helper->toSlug('Canción de Año Nuevo');
        $this->assertEquals('cancion-de-ano-nuevo', $result);
    }

    public function test_to_slug_collapses_multiple_spaces(): void
    {
        $result = $this->helper->toSlug('uno   dos   tres');
        $this->assertEquals('uno-dos-tres', $result);
    }

    // ─────────────────────────────────────────────
    // countWords()
    // ─────────────────────────────────────────────

    public function test_count_words_returns_correct_count(): void
    {
        $result = $this->helper->countWords('Hola Mundo PHP');
        $this->assertEquals(3, $result);
    }

    public function test_count_words_handles_multiple_spaces(): void
    {
        $result = $this->helper->countWords('uno   dos     tres');
        $this->assertEquals(3, $result);
    }

    public function test_count_words_returns_zero_for_empty_string(): void
    {
        $result = $this->helper->countWords('');
        $this->assertEquals(0, $result);
    }

    public function test_count_words_returns_zero_for_only_spaces(): void
    {
        $result = $this->helper->countWords('     ');
        $this->assertEquals(0, $result);
    }
}
