// What checkLines accepts and refuses, on changed copies of the list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkLines } from './lines.mjs';

// A copy with a known version, so these tests don't depend on today's list.
const dated = (list, version, day) => list.replace(/^! Version: .*$/m, `! Version: ${version}`).replace(/^! Last modified: .*$/m, `! Last modified: ${day}`);
const list = dated(readFileSync(new URL('../fari-list.txt', import.meta.url), 'utf8').trimEnd() + '\n', '2026.12.22.3', '22 Dec 2026');
const now = Date.UTC(2026, 11, 22, 12);
const ok = (text, before, at = now) => assert.deepEqual(checkLines(text, before, at), []);
const no = (why, text, before, at = now) => assert.match(checkLines(text, before, at).join('\n'), why);
const scam = host => `||${host}^\n||${host}^$document\n`;

test('the list as it is passes, today and years later', () => {
  ok(list); ok(list, list); ok(list, list, Date.UTC(2030, 0, 1));
});
test('an ordinary change passes: a new filter and the next version', () => {
  ok(dated(list, '2026.12.22.4', '22 Dec 2026') + '||new-ad.ge^\n', list);
  ok(dated(list, '2026.12.22.10', '22 Dec 2026') + scam('gpost-ge.example'), list);
  // Written a few days before it is merged.
  ok(dated(list, '2026.12.23.1', '23 Dec 2026') + '||new-ad.ge^\n', list, now + 5 * 86400000);
  // Already the next day in Georgia.
  ok(dated(list, '2026.12.23.1', '23 Dec 2026') + '||new-ad.ge^\n', list, Date.UTC(2026, 11, 22, 20, 30));
});
test('a change to comments alone keeps its version', () => ok(list.replace('! Fake Adjarabet', '! A fake Adjarabet'), list));

test('the version is a real day that is not ahead, and a number', () => {
  for (const v of ['4.2', 'soon', '2026.12.22', '2026.12.22.0', '202612220400']) no(/is not in the form/, dated(list, v, '22 Dec 2026'));
  no(/does not exist/, dated(list, '2026.13.45.1', '22 Dec 2026'));
  no(/does not exist/, dated(list, '2026.02.30.1', '22 Dec 2026'));
  no(/is ahead of today/, dated(list, '2062.12.22.4', '22 Dec 2062'));
  no(/is ahead of today/, dated(list, '2026.12.25.1', '25 Dec 2026'));
});
test('Last modified is the day of the version', () => {
  no(/is not the day of version/, dated(list, '2026.12.22.4', '1 Jan 2020'));
  no(/no "Last modified" line/, list.replace(/^! Last modified: .*\n/m, ''));
});
test('the version goes up when the filters change, and never down', () => {
  no(/has to go up/, list + '||new-ad.ge^\n', list);
  no(/lower than before/, dated(list, '2026.12.21.9', '21 Dec 2026') + '||new-ad.ge^\n', list);
  no(/lower than before/, dated(list, '2020.01.01.1', '1 Jan 2020'), list);
});

test('$document is for one scam site, in its section, next to its own filter', () => {
  for (const host of ['google.com', 'gov.ge', 'my.gov.ge', 'com.ge', 'facebook.com', 'github.io', 'bankofgeorgia.ge']) no(/far more than one scam site/, list + scam(host));
  ok(list + scam('fake-bank.com.ge') + scam('fake-login.github.io'));
  no(/needs \|\|fake\.example\^/, list + '||fake.example^$document\n');
  no(/write it as/, list + '||fake.example^$document,third-party\n');
  no(/write it as/, list + '||fake.example^$all\n');
  no(/write it as/, list + '@@||fake.example^$document\n');
  no(/belongs in the scam section/, list.replace('! ==================== 2.', scam('fake.example') + '! ==================== 2.'));
});
test('one change adds a handful of scam sites, not hundreds', () => {
  const many = n => dated(list, '2026.12.22.4', '22 Dec 2026') + Array.from({ length: n }, (_, i) => scam(`shop-${i}.example`)).join('');
  ok(many(20), list);
  no(/21 new scam sites at once/, many(21), list);
  ok(many(300));
});
