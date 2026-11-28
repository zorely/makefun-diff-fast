const KEEP = 0;
const DELETE = 1;
const INSERT = 2;
function tokenize(text) {
  const parts = text.split('\n');
  const last = parts.length - 1;
  const lines = new Array(last + 1);
  for (let i = 0; i < last; i++) lines[i] = parts[i] + '\n';
  if (parts[last] !== '') lines[last] = parts[last];
  else lines.length = last;
  return lines;
}
function intern(aLines, bLines) {
  const map = new Map();
  const aIds = new Int32Array(aLines.length);
  const bIds = new Int32Array(bLines.length);
  let next = 0;
  for (let i = 0; i < aLines.length; i++) {
    const s = aLines[i];
    let id = map.get(s);
    if (id === undefined) { id = next++; map.set(s, id); }
    aIds[i] = id;
  }
  for (let i = 0; i < bLines.length; i++) {
    const s = bLines[i];
    let id = map.get(s);
    if (id === undefined) { id = next++; map.set(s, id); }
    bIds[i] = id;
  }
  return { aIds, bIds };
}
function myersRuns(A, B) {
  const n = A.length;
  const m = B.length;
  if (n === 0 && m === 0) return [];
  if (n === 0) return [{ kind: INSERT, count: m }];
  if (m === 0) return [{ kind: DELETE, count: n }];
  const trace = [];
  {
    const v0 = new Int32Array(1);
    let x = 0;
    while (x < n && x < m && A[x] === B[x]) x++;
    v0[0] = x;
    trace.push(v0);
    if (x === n && x === m) return [];
  }
  let D = -1;
  let kEnd = 0;
  outer:
  for (let d = 1; d <= n + m; d++) {
    const prev = trace[d - 1];
    const cur = new Int32Array(2 * d + 1);
    cur.fill(-1);
    trace.push(cur);
    // k = -d: insertion only (deletion's diagonal is out of range).
    {
      const xp = prev[0];
      if (xp >= 0 && xp + d <= m) {
        let nx = xp;
        let y = nx + d;
        while (nx < n && y < m && A[nx] === B[y]) { nx++; y++; }
        cur[0] = nx;
        if (nx === n && y === m) { D = d; kEnd = -d; break outer; }
      }
    }
    // Interior k: both predecessors are in range, so no bounds checks.
    for (let k = -d + 2; k <= d - 2; k += 2) {
      const xpDel = prev[k + d - 2];
      const xpIns = prev[k + d];
      let delX = -2;
      let insX = -2;
      if (xpDel >= 0 && xpDel < n) delX = xpDel + 1;
      if (xpIns >= 0 && xpIns - k <= m) insX = xpIns;
      let nx;
      if (delX >= 0 && (insX < 0 || delX >= insX)) nx = delX;
      else if (insX >= 0) nx = insX;
      else continue;
      let y = nx - k;
      while (nx < n && y < m && A[nx] === B[y]) { nx++; y++; }
      cur[k + d] = nx;
      if (nx === n && y === m) { D = d; kEnd = k; break outer; }
    }
    // k = d: deletion only (insertion's diagonal is out of range).
    {
      const xp = prev[2 * (d - 1)];
      if (xp >= 0 && xp < n) {
        let nx = xp + 1;
        let y = nx - d;
        while (nx < n && y < m && A[nx] === B[y]) { nx++; y++; }
        cur[2 * d] = nx;
        if (nx === n && y === m) { D = d; kEnd = d; break outer; }
      }
    }
  }
  if (D < 0) throw new Error('makefun-diff: the search ended without reaching both ends');
  const rev = [];
  let k = kEnd;
  let x = n;
  for (let d = D; d >= 1; d--) {
    const prev = trace[d - 1];
    let delX = -2;
    let insX = -2;
    if (k - 1 >= -(d - 1) && k - 1 <= d - 1) {
      const xp = prev[(k - 1) + (d - 1)];
      if (xp >= 0 && xp < n) delX = xp + 1;
    }
    if (k + 1 >= -(d - 1) && k + 1 <= d - 1) {
      const xp = prev[(k + 1) + (d - 1)];
      if (xp >= 0 && (xp - k) <= m) insX = xp;
    }
    const isDel = delX >= 0 && (insX < 0 || delX >= insX);
    const xStart = isDel ? delX : insX;
    const snake = x - xStart;
    if (snake > 0) rev.push([KEEP, snake]);
    rev.push([isDel ? DELETE : INSERT, 1]);
    const kPrev = isDel ? k - 1 : k + 1;
    x = prev[kPrev + (d - 1)];
    k = kPrev;
  }
  const x0 = trace[0][0];
  if (x0 > 0) rev.push([KEEP, x0]);
  const runs = [];
  for (let i = rev.length - 1; i >= 0; i--) {
    const kind = rev[i][0];
    const count = rev[i][1];
    const last = runs[runs.length - 1];
    if (last !== undefined && last.kind === kind) last.count += count;
    else runs.push({ kind, count });
  }
  return runs;
}
function written(op, line) {
  return line.endsWith('\n') ? op + line : op + line + '\n%\n';
}
export function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const a = tokenize(input.old);
  const b = tokenize(input.new);
  const n = a.length;
  const m = b.length;
  const { aIds, bIds } = intern(a, b);
  let prefix = 0;
  while (prefix < n && prefix < m && aIds[prefix] === bIds[prefix]) prefix++;
  let suffix = 0;
  while (suffix < n - prefix && suffix < m - prefix && aIds[n - 1 - suffix] === bIds[m - 1 - suffix]) suffix++;
  const runs = [];
  if (prefix > 0) runs.push({ kind: KEEP, count: prefix });
  runs.push(...myersRuns(aIds.subarray(prefix, n - suffix), bIds.subarray(prefix, m - suffix)));
  if (suffix > 0) runs.push({ kind: KEEP, count: suffix });
  const changes = [];
  let o = 0;
  let p = 0;
  let deleted = 0;
  let inserted = 0;
  for (const r of runs) {
    if (r.kind === KEEP) { o += r.count; p += r.count; continue; }
    let c = changes[changes.length - 1];
    if (c === undefined || c.o + c.dels !== o || c.p + c.ins !== p) { c = { o, p, dels: 0, ins: 0 }; changes.push(c); }
    if (r.kind === DELETE) { c.dels += r.count; o += r.count; deleted += r.count; }
    else { c.ins += r.count; p += r.count; inserted += r.count; }
  }
  const hunks = [];
  for (const c of changes) {
    const h = hunks[hunks.length - 1];
    const prev = h !== undefined ? h[h.length - 1] : undefined;
    if (prev !== undefined && c.o - (prev.o + prev.dels) <= 2 * 3) h.push(c);
    else hunks.push([c]);
  }
  const out = [`makefun-diff/1 old=${n} new=${m} hunks=${hunks.length} deleted=${deleted} inserted=${inserted}\n`];
  for (const h of hunks) {
    const first = h[0];
    const last = h[h.length - 1];
    const oldStart = Math.max(0, first.o - 3);
    const newStart = first.p - (first.o - oldStart);
    const after = Math.min(3, n - (last.o + last.dels));
    const oldEnd = last.o + last.dels + after;
    const newEnd = last.p + last.ins + after;
    out.push(`@ ${oldStart + 1} ${oldEnd - oldStart} ${newStart + 1} ${newEnd - newStart}\n`);
    let at = oldStart;
    for (const c of h) {
      for (; at < c.o; at++) out.push(written('=', a[at]));
      for (let i = 0; i < c.dels; i++) out.push(written('-', a[c.o + i]));
      for (let i = 0; i < c.ins; i++) out.push(written('+', b[c.p + i]));
      at = c.o + c.dels;
    }
    for (; at < oldEnd; at++) out.push(written('=', a[at]));
  }
  return out.join('');
}
