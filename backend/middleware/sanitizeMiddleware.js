function sanitizeObject(value) {
  if (!value || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    for (const item of value) sanitizeObject(item);
    return;
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete value[key];
      continue;
    }

    sanitizeObject(value[key]);
  }
}

function sanitizeMongoKeys(req, _res, next) {
  try {
    if (req.body && typeof req.body === 'object') sanitizeObject(req.body);
    if (req.params && typeof req.params === 'object') sanitizeObject(req.params);
    if (req.query && typeof req.query === 'object') sanitizeObject(req.query);

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = sanitizeMongoKeys;
