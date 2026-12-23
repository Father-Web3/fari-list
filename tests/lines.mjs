// What the lines of the list must look like. check.mjs runs this on
// fari-list.txt, and lines.test.mjs on changed copies of it.

// Sites with so many visitors that a filter for the whole of one is a mistake.
// The last two rows are where people sign in to them, when that is an address
// of its own.
// Fari Guard ignores them in the scam section too (wellKnown in its feeds.js).
const wellKnown = ['google.com', 'google.ge', 'youtube.com', 'facebook.com', 'instagram.com', 'whatsapp.com', 'x.com', 'tiktok.com', 'linkedin.com',
  'microsoft.com', 'live.com', 'apple.com', 'icloud.com', 'amazon.com', 'paypal.com', 'yahoo.com', 'wikipedia.org', 'github.com', 'mozilla.org', 'telegram.org',
  'gov.ge', 'gpost.ge', 'bankofgeorgia.ge', 'tbcbank.ge', 'libertybank.ge',
  'accounts.google.com', 'accounts.youtube.com', 'login.live.com', 'login.microsoftonline.com', 'account.apple.com', 'appleid.apple.com', 'idmsa.apple.com',
  'login.yahoo.com', 'web.whatsapp.com', 'web.telegram.org', 'ibank.bog.ge', 'account.bog.ge', 'tbconline.ge'];
// Endings under which anybody can have a site: every one in .ge, and the
// larger free hosts. Fari Guard knows all of them, from the Public Suffix List.
const endings = new Set(['com.ge', 'cyb.ge', 'edu.ge', 'gov.ge', 'llc.ge', 'net.ge', 'online.ge', 'org.ge', 'pvt.ge', 'school.ge', 'tnx.ge', 'ddns.ge',
  'github.io', 'gitlab.io', 'pages.dev', 'workers.dev', 'web.app', 'firebaseapp.com', 'netlify.app', 'vercel.app', 'herokuapp.com', 'blogspot.com',
  'weebly.com', 'wixsite.com', 'wordpress.com', 'co.uk', 'com.tr', 'com.ru']);
// www. and m. are the same site.
const tooBroad = host => endings.has(host) || host.endsWith('.gov.ge') ||
  wellKnown.some(site => site === host.replace(/^(?:www|m)\./, '') || site.endsWith('.' + host));
// Parts of the well-known sites that are services of their own. In the scam
// section one page of them can be named, but no filter may block all of one.
const services = ['mail', 'docs', 'drive', 'maps', 'translate', 'calendar', 'meet', 'photos', 'play', 'sites'].map(name => name + '.google.com');
// The host that a filter blocks as a whole, on every page or on all but a few,
// however its start is written: ||host, |https://host, ://host or host alone.
function wholeHost(rule) {
  const [, host, options = ''] = /^\|{0,2}(?:[a-z*]*:?\/\/)?((?:[a-z\d-]+\.)*[a-z\d-]+)\.?[\^/|*]*(?:\$(.*))?$/i.exec(rule) ?? [];
  const pages = /(?:^|,)domain=([^,]*)/.exec(options)?.[1].split('|');
  return pages?.some(page => !page.startsWith('~')) ? undefined : host?.toLowerCase();
}
// How many scam sites one change may add.
const MOST = 20;

export const rulesIn = list => list.split('\n').filter(l => l && !l.startsWith('!') && !l.startsWith('['));
const header = (list, key) => list.split('\n').find(l => l.startsWith(`! ${key}: `))?.slice(key.length + 4).trim() ?? '';
const parts = version => /^(\d{4})\.(\d\d)\.(\d\d)\.([1-9]\d{0,3})$/.exec(version)?.slice(1).map(Number);
const later = (a, b) => { const i = a.findIndex((n, k) => n !== b[k]); return i >= 0 && a[i] > b[i]; };
const hostsIn = rules => new Set(rules.map(r => /^\|\|([a-z\d.-]+)\^\$document$/.exec(r)?.[1]).filter(Boolean));

// The version is a day and a number: 2026.12.22.3 is the third of 22 Dec 2026.
function checkVersion(list, now, problems) {
  const version = header(list, 'Version'), v = parts(version);
  if (!v) return void problems.push(`version "${version}" is not in the form 2026.12.22.3`);
  const day = new Date(Date.UTC(v[0], v[1] - 1, v[2]));
  if (day.getUTCMonth() !== v[1] - 1 || day.getUTCDate() !== v[2]) return void problems.push(`version ${version} names a day that does not exist`);
  // Tomorrow in UTC is already today in Georgia for part of the evening.
  if (day > now + 86400000) problems.push(`version ${version} is ahead of today`);
  const said = header(list, 'Last modified');
  if (Date.parse(said + ' UTC') !== day.getTime()) problems.push(`"Last modified: ${said}" is not the day of version ${version}`);
  return v;
}

// before: the list this change starts from, or nothing.
export function checkLines(list, before = '', now = Date.now()) {
  const problems = [], lines = list.split('\n'), rules = rulesIn(list), all = new Set(rules);
  for (const key of ['Title', 'Version', 'Last modified', 'Expires', 'Homepage', 'Licence'])
    if (!header(list, key)) problems.push(`header has no "${key}" line`);
  const v = header(list, 'Version') && checkVersion(list, now, problems);

  const seen = new Set();
  for (const rule of rules) {
    if (seen.has(rule)) problems.push(`duplicate: ${rule}`);
    seen.add(rule);
    if (/\s$/.test(rule)) problems.push(`trailing space: ${rule}`);
    if (/:has-text\(|:upward\(|#@?#\+js\(|#\$#|\$\$/.test(rule)) problems.push(`only works in some blockers: ${rule}`);
    const host = wholeHost(rule);
    // A top-level ending such as ge has no dot.
    if (host && (tooBroad(host) || services.includes(host) || !host.includes('.') && rule.startsWith('||'))) problems.push(`blocks far more than ads: ${rule}`);
    // A hiding filter for every site that names only a tag, or everything.
    if (/^##(?:\*|[a-z][a-z\d]*)$/i.test(rule)) problems.push(`hides far more than ads: ${rule}`);
  }

  // $document stops visits to a whole site, so it has a place and a form.
  let scams = false;
  for (const line of lines) {
    if (/^! =+ .* =+$/.test(line)) scams = /Scam sites/.test(line);
    if (/^[!\[]/.test(line) || !/\$(?:.*,)?(?:document|doc|all)(?:,|\s*$)/.test(line)) continue;
    const host = /^\|\|([a-z\d-]+(?:\.[a-z\d-]+)+)\^\$document$/.exec(line)?.[1];
    if (!host) problems.push(`write it as ||address^$document: ${line}`);
    else if (tooBroad(host)) problems.push(`covers far more than one scam site: ${line}`);
    else if (!all.has(`||${host}^`)) problems.push(`needs ||${host}^ next to it: ${line}`);
    if (!scams) problems.push(`belongs in the scam section: ${line}`);
  }

  if (before) {
    const was = parts(header(before, 'Version')), old = rulesIn(before);
    const changed = old.join('\n') !== rules.join('\n');
    if (v && was && later(was, v)) problems.push('the version is lower than before');
    else if (v && was && changed && !later(v, was)) problems.push('the filters changed, so the version has to go up');
    const known = hostsIn(old), added = [...hostsIn(rules)].filter(h => !known.has(h)).length;
    if (added > MOST) problems.push(`${added} new scam sites at once, and ${MOST} is the most`);
  }
  return problems;
}
