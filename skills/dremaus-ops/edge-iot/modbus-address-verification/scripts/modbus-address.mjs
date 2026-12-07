#!/usr/bin/env node
// Converts Modbus reference notation (5-digit 0xxxx/1xxxx/3xxxx/4xxxx or
// 6-digit 0xxxxx..4xxxxx) to function code + zero-based protocol address,
// and back. Usage:
//   node modbus-address.mjs 40001           -> FC3 holding register, address 0
//   node modbus-address.mjs --fc 3 --addr 0 -> 40001 / 400001
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TABLES = {
  0: { fc: 1, table: 'coil', write: 5 },
  1: { fc: 2, table: 'discrete input', write: null },
  3: { fc: 4, table: 'input register', write: null },
  4: { fc: 3, table: 'holding register', write: 6 }
};
const BY_FC = { 1: 0, 2: 1, 4: 3, 3: 4, 5: 0, 15: 0, 6: 4, 16: 4 };

export function fromReference(ref) {
  const s = String(ref).trim();
  if (!/^\d{5,6}$/.test(s)) throw new Error('reference must be 5 or 6 digits, e.g. 40001 or 400001');
  const prefix = Number(s[0]);
  const t = TABLES[prefix];
  if (!t) throw new Error(`unknown table prefix ${prefix}`);
  const offset = Number(s.slice(1));
  if (offset < 1) throw new Error('reference offsets start at 1');
  const address = offset - 1;
  if (address > 65535) throw new Error('address above 65535');
  return { fc: t.fc, table: t.table, writeFc: t.write, address };
}

export function toReference(fc, address) {
  const prefix = BY_FC[fc];
  if (prefix === undefined) throw new Error(`unsupported function code ${fc}`);
  if (!Number.isInteger(address) || address < 0 || address > 65535) throw new Error('address must be 0..65535');
  const five = address <= 9998 ? `${prefix}${String(address + 1).padStart(4, '0')}` : null;
  const six = `${prefix}${String(address + 1).padStart(5, '0')}`;
  return { five, six };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = process.argv.slice(2);
  try {
    if (a[0] === '--fc') {
      const r = toReference(Number(a[1]), Number(a[a.indexOf('--addr') + 1]));
      console.log(`5-digit: ${r.five ?? '(out of range)'}  6-digit: ${r.six}`);
    } else if (a[0]) {
      const r = fromReference(a[0]);
      console.log(`FC${r.fc} ${r.table}, protocol address ${r.address} (0x${r.address.toString(16).padStart(4, '0')})${r.writeFc ? `, write with FC${r.writeFc}` : ', read-only'}`);
    } else {
      console.error('usage: modbus-address.mjs <reference> | --fc <n> --addr <n>');
      process.exit(2);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
