/**
 * Recursively strips MongoDB operator keys ($...) and NUL bytes from request payloads
 * to prevent NoSQL operator injection while preserving normal text.
 */
function cleanObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }
  if (obj !== null && typeof obj === 'object') {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
      if (key.startsWith('$') || key.includes('\0')) continue;
      cleaned[key] = cleanObject(value);
    }
    return cleaned;
  }
  if (typeof obj === 'string') {
    return obj.replace(/\0/g, '');
  }
  return obj;
}

function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith('$') || key.includes('\0')) {
        delete req.query[key];
      } else {
        req.query[key] = cleanObject(req.query[key]);
      }
    }
  }
  next();
}

module.exports = { sanitizeInput };
