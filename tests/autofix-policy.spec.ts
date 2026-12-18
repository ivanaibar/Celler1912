import { expect, test } from "@playwright/test";
import { acceptsPatchPath, acceptsPullRequest, maxAttempts, nextAttempt } from "../scripts/ci/autofix-policy.mjs";

test("el segundo intento hereda el presupuesto del primer commit automático", () => {
  const first = { sha: "original", nextSha: "primera-correccion", attempt: 1 };
  const second = { sha: "primera-correccion", nextSha: "segunda-correccion", attempt: 2 };

  expect(nextAttempt([], "original")).toBe(1);
  expect(nextAttempt([first], first.nextSha)).toBe(2);
  expect(nextAttempt([first, second], second.nextSha)).toBeGreaterThan(maxAttempts);
  expect(nextAttempt([first, second], "nuevo-cambio-humano")).toBe(1);
});

test("una entrega repetida conserva el intento reservado", () => {
  expect(nextAttempt([{ sha: "original", attempt: 1 }], "original")).toBeNull();
  expect(nextAttempt([{ sha: "agotado", status: "exhausted" }], "agotado")).toBeNull();
});

test("la reparación se limita al SHA vigente de un PR interno", () => {
  const repository = "ivanaibar/Celler1912";
  const branch = "feat/visita";
  const pr = {
    state: "open",
    author_association: "OWNER",
    base: { ref: "main" },
    head: { repo: { full_name: repository }, ref: branch, sha: "vigente" },
  };

  expect(acceptsPullRequest(pr, repository, branch, "vigente")).toBe(true);
  expect(acceptsPullRequest(pr, repository, branch, "anterior")).toBe(false);
  expect(acceptsPullRequest({ ...pr, state: "closed" }, repository, branch, "vigente")).toBe(false);
  const fork = { ...pr, head: { ...pr.head, repo: { full_name: "fork/Celler1912" } } };
  expect(acceptsPullRequest(fork, repository, branch, "vigente")).toBe(false);
});

test("el parche automático puede editar solo código o HTML de la aplicación", () => {
  expect(acceptsPatchPath("src/visit/navigation.ts")).toBe(true);
  expect(acceptsPatchPath("index.html")).toBe(true);
  for (const path of [".github/workflows/ci.yml", "tests/scene.spec.ts", "src/../package.json", "src/script.sh"]) {
    expect(acceptsPatchPath(path)).toBe(false);
  }
});
