// Turns the public events feed of a GitHub user into a short list of timeline entries.

// The feed does not say whether a closed pull request was merged, so both count as "finished".
const PR_ACTIONS = { opened: 'opened', closed: 'finished', merged: 'finished' };

// which feed events count, and under which kind (plus a variant that keeps unlike things apart)
function classify(event) {
  const payload = event.payload || {};
  switch (event.type) {
    case 'PushEvent': return { kind: 'push', variant: '' };
    case 'PullRequestEvent': return Object.hasOwn(PR_ACTIONS, payload.action) ? { kind: 'pr', variant: PR_ACTIONS[payload.action] } : null;
    case 'PullRequestReviewEvent': return { kind: 'review', variant: '' };
    case 'ReleaseEvent': return { kind: 'release', variant: '' };
    case 'CreateEvent': return payload.ref_type === 'repository' ? { kind: 'repo', variant: '' } : null;
    default: return null;
  }
}

function wording(kind, variant, count) {
  switch (kind) {
    case 'push': return 'pushed commits';
    case 'pr': return count > 1 ? `${count} pull requests ${variant}` : `${variant} a pull request`;
    case 'review': return count > 1 ? `reviewed ${count} pull requests` : 'reviewed a pull request';
    case 'release': return count > 1 ? `published ${count} releases` : 'published a release';
    default: return 'created the repository';
  }
}

export function summarize(events, { limit = 5 } = {}) {
  if (!Array.isArray(events)) return [];
  const groups = new Map();
  for (const event of events) {
    const name = event?.repo?.name;
    const time = Date.parse(event?.created_at);
    if (typeof name !== 'string' || Number.isNaN(time)) continue;
    const c = classify(event);
    if (!c) continue;
    const date = new Date(time).toISOString().slice(0, 10);
    const repo = name.slice(name.indexOf('/') + 1);
    const key = [name, c.kind, c.variant, date].join('|');
    const g = groups.get(key);
    if (g) { g.count++; g.latest = Math.max(g.latest, time); } else groups.set(key, { date, repo, ...c, count: 1, latest: time });
  }
  return [...groups.values()]
    .sort((a, b) => b.latest - a.latest)
    .slice(0, limit)
    .map(({ date, repo, kind, variant, count }) => ({ date, repo, kind, count, what: wording(kind, variant, count) }));
}
