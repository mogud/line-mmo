// Bake the player's foot clearance from the very same prop origins used
// for drawing. Run with --check to detect a stale mask after editing a map.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const input = path.resolve(__dirname, '../assets/world.csv');
const output = path.resolve(__dirname, '../../shared/src/terrain.bin');
const step = 4, side = 6000 / step;

function bake(rows) {
  // Two bits per cell. Bit 0 stops movement, bit 1 reserves a slightly
  // wider turn for routed travel and client prediction corrections.
  const data = Buffer.alloc(side * side / 4);
  function mark(x, y, rx, ry, oval, bits) {
    const x0 = Math.max(0, Math.floor((x - rx) / step));
    const y0 = Math.max(0, Math.floor((y - ry) / step));
    const x1 = Math.min(side - 1, Math.floor((x + rx) / step));
    const y1 = Math.min(side - 1, Math.floor((y + ry) / step));
    for (let j = y0; j <= y1; ++j) {
      for (let i = x0; i <= x1; ++i) {
        const dx = (i * step + step / 2 - x) / rx;
        const dy = (j * step + step / 2 - y) / ry;
        if (oval ? dx * dx + dy * dy > 1 : Math.max(Math.abs(dx), Math.abs(dy)) > 1) continue;
        const cell = j * side + i;
        data[cell >> 2] |= bits << (2 * (cell & 3));
      }
    }
  }
  for (const [id, x, y] of rows) {
    if (![id, x, y].every(Number.isInteger) || id < 0 || id >= 32) throw Error('Invalid scenery row');
    if (id < 16 && id % 4 !== 3) {
      mark(x, y - 2, 13, 10, true, 3);
      mark(x, y - 2, 19, 16, true, 2);
    } else if (id >= 28) {
      mark(x, y - 13, 47, 20, false, 3);
      mark(x, y - 13, 53, 26, false, 2);
    }
  }
  return data;
}

function writeTerrain(rows) {
  fs.mkdirSync(path.dirname(output), {recursive: true});
  fs.writeFileSync(output, bake(rows));
}
module.exports = {writeTerrain};

if (require.main === module) {
  const rows = fs.readFileSync(input, 'utf8').trim().split(/\r?\n/).map(line => line.split(',').map(Number));
  if (process.argv.includes('--check')) {
    if (!fs.readFileSync(output).equals(bake(rows))) throw Error('Rebuild using node client/tools/terrain.cjs');
  } else {
    writeTerrain(rows);
  }
  console.log('Terrain OK, %d scenery rows', rows.length);
}
