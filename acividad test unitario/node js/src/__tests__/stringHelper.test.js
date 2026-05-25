const StringHelper = require('../stringHelper');

describe('StringHelper', () => {

  let helper;

  // Crea una instancia fresca antes de cada test
  beforeEach(() => {
    helper = new StringHelper();
  });

  // ─────────────────────────────────────────────
  // truncate()
  // ─────────────────────────────────────────────
  describe('truncate()', () => {

    it('devuelve el texto original si su longitud es menor que maxLength', () => {
      // Arrange
      const text = 'Hola';
      // Act
      const result = helper.truncate(text, 10);
      // Assert
      expect(result).toBe('Hola');
    });

    it('devuelve el texto original si su longitud es IGUAL a maxLength (caso límite)', () => {
      const text = 'Exacto';
      expect(helper.truncate(text, 6)).toBe('Exacto');
    });

    it('trunca el texto y añade el sufijo por defecto "..." cuando supera maxLength', () => {
      const result = helper.truncate('JavaScript es genial', 10);
      expect(result).toBe('JavaScript...');
    });

    it('trunca el texto y añade un sufijo personalizado', () => {
      const result = helper.truncate('Texto muy largo', 5, ' [leer más]');
      expect(result).toBe('Texto [leer más]');
    });

    it('lanza una excepción si maxLength es 0', () => {
      expect(() => helper.truncate('Hola', 0)).toThrow('maxLength debe ser un número positivo.');
    });

    it('lanza una excepción si maxLength es negativo', () => {
      expect(() => helper.truncate('Hola', -3)).toThrow('maxLength debe ser un número positivo.');
    });

  });

  // ─────────────────────────────────────────────
  // toSlug()
  // ─────────────────────────────────────────────
  describe('toSlug()', () => {

    it('convierte un texto normal a slug en minúsculas con guiones', () => {
      // Arrange
      const text = 'Hola Mundo 2024';
      // Act
      const result = helper.toSlug(text);
      // Assert
      expect(result).toBe('hola-mundo-2024');
    });

    it('elimina caracteres especiales y signos de puntuación', () => {
      expect(helper.toSlug('¡Hola Mundo! 2024')).toBe('hola-mundo-2024');
    });

    it('maneja múltiples espacios entre palabras', () => {
      expect(helper.toSlug('Node   JS   Jest')).toBe('node-js-jest');
    });

    it('devuelve cadena vacía si el texto está vacío', () => {
      expect(helper.toSlug('')).toBe('');
    });

    it('maneja texto con caracteres acentuados (á, é, ñ, etc.)', () => {
      expect(helper.toSlug('Canción de Año Nuevo')).toBe('cancion-de-ano-nuevo');
    });

  });

  // ─────────────────────────────────────────────
  // countWords()
  // ─────────────────────────────────────────────
  describe('countWords()', () => {

    it('cuenta correctamente las palabras de una oración normal', () => {
      // Arrange
      const text = 'El cielo es azul';
      // Act
      const result = helper.countWords(text);
      // Assert
      expect(result).toBe(4);
    });

    it('cuenta correctamente con múltiples espacios entre palabras', () => {
      expect(helper.countWords('uno   dos    tres')).toBe(3);
    });

    it('devuelve 0 para texto vacío', () => {
      expect(helper.countWords('')).toBe(0);
    });

    it('devuelve 0 para texto con solo espacios', () => {
      expect(helper.countWords('     ')).toBe(0);
    });

    it('devuelve 1 para una sola palabra', () => {
      expect(helper.countWords('JavaScript')).toBe(1);
    });

  });

});
