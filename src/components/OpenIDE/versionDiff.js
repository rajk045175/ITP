/**
 * Computes a side-by-side line diff between `leftCode` and `rightCode` using LCS.
 * Adjacent removed/added lines are paired as 'modified' for clearer visual comparison.
 */
export function computeSideBySideDiff(leftCode = '', rightCode = '') {
  const a = leftCode.split('\n');
  const b = rightCode.split('\n');
  const n = a.length;
  const m = b.length;

  // Build LCS DP table
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  // Reconstruct raw operations
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: 'unchanged', left: a[i], right: b[j], leftNo: i + 1, rightNo: j + 1 });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'removed', left: a[i], right: '', leftNo: i + 1, rightNo: null });
      i += 1;
    } else {
      ops.push({ type: 'added', left: '', right: b[j], leftNo: null, rightNo: j + 1 });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: 'removed', left: a[i], right: '', leftNo: i + 1, rightNo: null });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: 'added', left: '', right: b[j], leftNo: null, rightNo: j + 1 });
    j += 1;
  }

  // Pair contiguous removed + added blocks into modified rows
  const rows = [];
  let idx = 0;
  while (idx < ops.length) {
    if (ops[idx].type === 'unchanged') {
      rows.push(ops[idx]);
      idx += 1;
      continue;
    }

    const removed = [];
    const added = [];
    while (idx < ops.length && ops[idx].type !== 'unchanged') {
      if (ops[idx].type === 'removed') removed.push(ops[idx]);
      else added.push(ops[idx]);
      idx += 1;
    }

    const pairCount = Math.max(removed.length, added.length);
    for (let k = 0; k < pairCount; k += 1) {
      const rem = removed[k];
      const add = added[k];
      if (rem && add) {
        rows.push({
          type: 'modified',
          left: rem.left,
          right: add.right,
          leftNo: rem.leftNo,
          rightNo: add.rightNo,
        });
      } else if (rem) {
        rows.push(rem);
      } else if (add) {
        rows.push(add);
      }
    }
  }

  return rows;
}
