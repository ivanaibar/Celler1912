export const maxAttempts = 2;

export function nextAttempt(records, sha) {
  // A retry or duplicate delivery for the same failed SHA does not spend another attempt.
  if (records.some((record) => record.sha === sha)) return null;
  const previous = records.findLast((record) => record.nextSha === sha);
  return (previous?.attempt ?? 0) + 1;
}

export function acceptsPatchPath(path) {
  return path === "index.html" || /^src\/(?:[\w-]+\/)*[\w-]+\.(?:ts|css)$/.test(path);
}

export function acceptsPullRequest(pr, repository, branch, sha) {
  return pr.state === "open" && pr.base.ref === "main" &&
    pr.head.repo?.full_name === repository && pr.head.ref === branch &&
    branch !== "main" && /^[\w./-]+$/.test(branch) && pr.head.sha === sha &&
    ["OWNER", "MEMBER", "COLLABORATOR"].includes(pr.author_association);
}
