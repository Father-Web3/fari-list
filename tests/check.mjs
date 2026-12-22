// Runs the captured requests through uBlock Origin's own filtering engine.
// Usage: node tests/check.mjs [folder holding easylist.txt and easyprivacy.txt]
import { readFileSync, existsSync } from 'node:fs';
import { StaticNetFilteringEngine } from '@gorhill/ubo-core';

const root = new URL('..', import.meta.url);
const list = readFileSync(new URL('fari-list.txt', root), 'utf8');
const { block, allow } = JSON.parse(readFileSync(new URL('tests/requests.json', root), 'utf8'));
const problems = [];

// 1. The file itself: header, duplicates, and filters every blocker can read.
const lines = list.split('\n');
for (const key of ['Title', 'Version', 'Expires', 'Homepage', 'Licence'])
  if (!lines.some(l => l.startsWith(`! ${key}: `))) problems.push(`header has no "${key}" line`);
const rules = lines.filter(l => l && !l.startsWith('!') && !l.startsWith('['));
const seen = new Set();
for (const rule of rules) {
  if (seen.has(rule)) problems.push(`duplicate: ${rule}`);
  seen.add(rule);
  if (/\s$/.test(rule)) problems.push(`trailing space: ${rule}`);
  if (/:has-text\(|:upward\(|##\+js\(|#\$#|\$\$/.test(rule)) problems.push(`only works in some blockers: ${rule}`);
}

// 2. The requests.
const snfe = await StaticNetFilteringEngine.create();
const match = ([url, type, originURL]) => snfe.matchRequest({ url, type, originURL });
const raw = async name => {
  const dir = process.argv[2];
  if (dir && existsSync(`${dir}/${name}.txt`)) return readFileSync(`${dir}/${name}.txt`, 'utf8');
  const r = await fetch(`https://easylist.to/easylist/${name}.txt`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return r.text();
};
const base = await Promise.all(['easylist', 'easyprivacy'].map(async name => ({ name, raw: await raw(name) })));
const ours = { name: 'fari-list', raw: list };

await snfe.useLists(base);
const before = block.filter(r => match(r) === 1).length;

await snfe.useLists([...base, ours]);
for (const r of block) if (match(r) !== 1) problems.push(`not blocked: ${r[1]} ${r[0]} on ${r[2]}`);
// EasyList blocks this one, so the exception has to win over it.
if (match(['https://uyure.net/uyure-check/popupads.js', 'script', 'https://uyure.net/']) === 1) problems.push('uyure.net exception does not work');

// Things that must keep working are checked against this list alone, so an
// EasyList change cannot fail the check.
await snfe.useLists([ours]);
for (const r of allow) if (match(r) === 1) problems.push(`must not be blocked: ${r[1]} ${r[0]} (${snfe.toLogData().raw})`);

console.log(`${rules.length} filters`);
console.log(`${block.length} ad, tracker and scam requests: EasyList + EasyPrivacy block ${before}, with this list ${block.filter(r => !problems.some(p => p.startsWith('not blocked') && p.includes(r[0]))).length}`);
console.log(`${allow.length} films, players and pages that must keep working`);
for (const p of problems) console.error('✖ ' + p);
process.exit(problems.length ? 1 : 0);
