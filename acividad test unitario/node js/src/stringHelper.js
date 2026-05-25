class StringHelper {

  /**
   * Trunca el texto a maxLength caracteres y añade el sufijo si fue recortado.
   * @param {string} text
   * @param {number} maxLength  - debe ser > 0
   * @param {string} suffix     - por defecto "..."
   * @returns {string}
   */
  truncate(text, maxLength, suffix = '...') {
    if (maxLength <= 0) {
      throw new Error('maxLength debe ser un número positivo.');
    }
    if (text.length <= maxLength) {
      return text;
    }
    return text.slice(0, maxLength) + suffix;
  }

  /**
   * Convierte un texto a formato slug (URL-friendly).
   * Ejemplo: "¡Hola Mundo! 2024" → "hola-mundo-2024"
   * @param {string} text
   * @returns {string}
   */
  toSlug(text) {
    return text
      .toLowerCase()
      // Normaliza caracteres acentuados/especiales (ñ, á, etc.) a su base ASCII
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Reemplaza espacios (uno o varios) por un guión
      .replace(/\s+/g, '-')
      // Elimina todo lo que no sea letra, número o guión
      .replace(/[^a-z0-9-]/g, '')
      // Colapsa guiones múltiples en uno solo
      .replace(/-+/g, '-')
      // Elimina guiones al inicio o al final
      .replace(/^-|-$/g, '');
  }

  /**
   * Cuenta las palabras de un texto.
   * Espacios múltiples y texto vacío son manejados correctamente.
   * @param {string} text
   * @returns {number}
   */
  countWords(text) {
    if (!text || !text.trim()) {
      return 0;
    }
    return text.trim().split(/\s+/).filter(Boolean).length;
  }
}

module.exports = StringHelper;
