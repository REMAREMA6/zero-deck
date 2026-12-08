const path = require('node:path');

module.exports = function ttfUrlLoader() {
  const fileName = path.basename(this.resourcePath);
  return `export default ${JSON.stringify(`/fonts/${fileName}`)};`;
};
