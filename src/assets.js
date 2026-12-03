const path = require('path');

// Keep the website and bot connected to the same checked-in brand assets.
module.exports = {
  happy: { url: '/logo.png', path: path.join(__dirname, '..', 'public', 'sunucuprofil.png') },
  sad: { url: '/sad-logo.jpg', path: path.join(__dirname, '..', 'public', 'saddiscoorp.jpg') },
  og: { url: '/og-image.png', path: path.join(__dirname, '..', 'public', 'og-image.png') },
  banner: { url: '/banner.png', path: path.join(__dirname, '..', 'public', 'discoorpafiş2.png') },
};
