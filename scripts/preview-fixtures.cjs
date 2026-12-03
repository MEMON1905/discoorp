// Isolated component QA. This never authenticates a user or writes application data.
const express = require('express');
const path = require('path');
const assets = require('../src/assets');
const { renderApp } = require('../src/web/app-shell');
const { fixture } = require('./ui-fixtures.cjs');
const app = express();
for (const asset of Object.values(assets)) app.get(asset.url, (req, res) => res.sendFile(asset.path));
app.use('/assets', express.static(path.join(__dirname, '..', 'dist', 'client', 'assets')));
app.post(/.*/, (req, res) => res.status(405).send('Component preview only. No data is saved.'));
app.get('/:screen', (req, res) => res.send(renderApp({ ...fixture(req.params.screen), locale: req.query.hl === 'en' ? 'en' : 'tr' })));
app.listen(3001, '127.0.0.1', () => console.log('Isolated UI fixtures: http://127.0.0.1:3001/editor'));
