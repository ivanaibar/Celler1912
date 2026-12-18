import { execFileSync } from "node:child_process";
import { readFileSync, appendFileSync } from "node:fs";
import { acceptsPatchPath, acceptsPullRequest, maxAttempts, nextAttempt } from "./autofix-policy.mjs";

const env = process.env;
const repository = env.GITHUB_REPOSITORY;
const { workflow_run: run } = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
const sha = run.head_sha;
const branch = run.head_branch;
const runLink = `[CI #${run.id}](${env.GITHUB_SERVER_URL}/${repository}/actions/runs/${run.id})`;
const marker = "<!-- celler1912-autofix:";

function api(path, args = [], body) {
  const request = body === undefined ? [] : ["--input", "-"];
  const result = execFileSync("gh", ["api", `repos/${repository}/${path}`, ...args, ...request], {
    encoding: "utf8",
    input: body === undefined ? undefined : JSON.stringify(body),
    maxBuffer: 8 * 1024 * 1024,
  });
  return JSON.parse(result);
}

function pullRequests() {
  const query = new URLSearchParams({ state: "open", base: "main", head: `${repository.split("/")[0]}:${branch}` });
  return api(`pulls?${query}`).filter((pr) => acceptsPullRequest(pr, repository, branch, sha));
}

function records(pr) {
  return api(`issues/${pr}/comments?per_page=100`, ["--paginate", "--slurp"]).flat().flatMap((comment) => {
    if (comment.user.login !== "github-actions[bot]" || !comment.body.startsWith(marker)) return [];
    const line = comment.body.split("\n", 1)[0];
    if (!line.endsWith(" -->")) return [];
    const record = JSON.parse(line.slice(marker.length, -4));
    return [{ ...record, commentId: comment.id }];
  });
}

function recordAttempt(pr, record, message, commentId) {
  const body = `${marker}${JSON.stringify(record)} -->\n${message}`;
  if (commentId) return api(`issues/comments/${commentId}`, ["--method", "PATCH"], { body });
  return api(`issues/${pr}/comments`, ["--method", "POST"], { body });
}

function output(key, value) {
  appendFileSync(env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

function plan() {
  if (run.path !== ".github/workflows/ci.yml" || run.event !== "pull_request" ||
      run.head_repository?.full_name !== repository || !/^[a-f0-9]{40}$/.test(sha)) return;
  const [pr, other] = pullRequests();
  if (!pr || other) return;

  const history = records(pr.number);
  const previous = history.findLast((record) => record.nextSha === sha);
  if (run.conclusion === "success") {
    if (previous && !history.some((record) => record.sha === sha && record.status === "success")) {
      recordAttempt(pr.number, { sha, status: "success" },
        `Reparación verificada en el intento ${previous.attempt} de ${maxAttempts}. ${runLink} pasó en \`${sha.slice(0, 7)}\`.`);
    }
    return;
  }
  if (run.conclusion !== "failure") return;
  const jobs = api(`actions/runs/${run.id}/attempts/${run.run_attempt}/jobs`).jobs;
  if (!jobs.some((job) => job.name === "verify" && job.conclusion === "failure")) return;

  const attempt = nextAttempt(history, sha);
  if (!attempt) return;
  if (attempt > maxAttempts) {
    recordAttempt(pr.number, { sha, status: "exhausted" },
      `Se agotaron los ${maxAttempts} intentos. El fallo en ${runLink} queda pendiente de revisión.`);
    return;
  }

  const files = api(`pulls/${pr.number}/files?per_page=100`, ["--paginate", "--slurp"]).flat();
  if (files.length !== pr.changed_files || files.some(({ filename, previous_filename }) =>
    [filename, previous_filename].some((path) => path && /^(?:\.(?:github|codex|agents)\/|scripts\/|package(?:-lock)?\.json$|\.npmrc$|AGENTS\.md$)/.test(path)))) {
    console.log("El PR cambia configuración o automatización y requiere revisión manual.");
    return;
  }

  const record = { sha, attempt, runId: run.id };
  const comment = recordAttempt(pr.number, record,
    `Intento ${attempt} de ${maxAttempts} para \`${sha.slice(0, 7)}\`. ${runLink} falló en \`verify\`.`);
  output("pr", pr.number);
  output("sha", sha);
  output("branch", branch);
  output("attempt", attempt);
  output("comment", comment.id);
}

function git(args, options = {}) {
  return execFileSync("git", ["-C", "work", "-c", "core.hooksPath=/dev/null", ...args], {
    encoding: "utf8", ...options,
  }).trim();
}

function publish() {
  const pr = Number(env.REPAIR_PR);
  const attempt = Number(env.REPAIR_ATTEMPT);
  const comment = Number(env.REPAIR_COMMENT);
  const record = { sha, attempt, runId: run.id };
  if (!pullRequests().some((candidate) => candidate.number === pr)) {
    recordAttempt(pr, record, "La rama avanzó o el PR se cerró. El intento termina aquí.", comment);
    return;
  }
  if (env.REPAIR_RESULT !== "success") {
    recordAttempt(pr, record, `Intento ${attempt} de ${maxAttempts} detenido al generar o comprobar el parche. ${runLink}`, comment);
    return;
  }

  let successor;
  try {
    const patch = readFileSync("patch/repair.diff", "utf8");
    if (!patch || Buffer.byteLength(patch) > 65536) throw new Error("Parche vacío o demasiado grande.");
    if (git(["rev-parse", "HEAD"]) !== sha) throw new Error("El checkout pertenece a otro commit.");
    git(["apply", "--index", "--whitespace=error", "-"], { input: patch });
    const changes = git(["diff", "--cached", "--raw", "--no-renames", "-z"]).split("\0");
    if (changes.at(-1) === "") changes.pop();
    if (!changes.length || changes.length % 2 !== 0 || changes.length > 10) throw new Error("Alcance del parche inválido.");
    for (let index = 0; index < changes.length; index += 2) {
      if (!/^:100644 100644 [a-f0-9]+ [a-f0-9]+ M$/.test(changes[index]) ||
          !acceptsPatchPath(changes[index + 1])) throw new Error("El parche modifica un archivo fuera del alcance permitido.");
    }
    if (git(["diff", "--cached", "--numstat"]).split("\n").some((line) => line.startsWith("-\t"))) {
      throw new Error("El parche incluye un archivo binario.");
    }
    git(["-c", "user.name=Codex CI", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
      "commit", "-m", `Corrige CI con Codex (intento ${attempt}/${maxAttempts})`]);
    successor = git(["rev-parse", "HEAD"]);
    // Save the successor before the push so the next CI delivery inherits the budget.
    recordAttempt(pr, { ...record, nextSha: successor }, `Intento ${attempt} de ${maxAttempts}: corrección \`${successor.slice(0, 7)}\` preparada a partir de ${runLink}.`, comment);
    if (!env.CODEX_AUTOFIX_PUSH_TOKEN) throw new Error("Falta CODEX_AUTOFIX_PUSH_TOKEN.");
    git(["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", "push",
      `--force-with-lease=refs/heads/${branch}:${sha}`, "origin", `HEAD:refs/heads/${branch}`], {
      env: { ...env, GH_TOKEN: env.CODEX_AUTOFIX_PUSH_TOKEN },
    });
  } catch (error) {
    // A push can reach GitHub even if its client loses the response.
    recordAttempt(pr, { ...record, nextSha: successor },
      `Intento ${attempt} de ${maxAttempts}: no se pudo confirmar la publicación del parche. ${runLink}`, comment);
    throw error;
  }
}

if (process.argv[2] === "plan") plan();
else if (process.argv[2] === "publish") publish();
else throw new Error("Usa plan o publish.");
