const assert = require('node:assert/strict');
const store = require('../src/db/store');
const { createSampleServers } = require('../src/db/sample-servers');

const totals = store.getPlatformStats();
let added = 0;
for (const server of Object.values(createSampleServers())) {
  if (!store.getServer(server.id)) { store.upsertServer(server.id, server); added++; }
}
const original = store.getServer('demo-j4jdm');
if (original && !original.iconUrl) store.upsertServer(original.id, { iconUrl: '/logo.png' });
assert.deepEqual(store.getPlatformStats(), totals, 'Samples must not affect live totals');
console.log(`Added ${added} sample communities. Live totals unchanged.`);
