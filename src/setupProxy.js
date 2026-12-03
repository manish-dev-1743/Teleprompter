// Loaded automatically by the Create React App dev server (`pnpm start`).
const { handleHealth } = require('../server/health');

module.exports = function setupProxy(app) {
  app.get('/api/health', handleHealth);
};
