/**
 * Escapes special regular-expression characters in user search strings
 * to prevent regex syntax errors (e.g. "C++") and ReDoS attacks.
 */
function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { escapeRegex };
