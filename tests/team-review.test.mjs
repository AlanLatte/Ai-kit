import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = fileURLToPath(new URL("../skills/team-review/sync-comments.mjs", import.meta.url));
const tuicrBin = process.env.AI_KIT_TEST_TUICR_DIR;
const finding = { content: "[R-001][finding][E-001] Old branch bypasses the guard", author: "Theorist", file: "code.txt", line: 1, side: "old" };

function sync(mode, target, rows, options = {}) {
  return spawnSync(process.execPath, [script, mode, target], { ...options, input: JSON.stringify(rows), encoding: "utf8" });
}

test("draft mode refuses internal debate and local session paths before opening tuicr", () => {
  const debate = sync("draft", "gh:owner/repo/pr/9", [finding]);
  assert.equal(debate.status, 1);
  assert.match(debate.stderr, /Internal debate/);
  const local = sync("draft", "/tmp/local-only.json", [{ ...finding, content: "Keep the guard here" }]);
  assert.equal(local.status, 1);
  assert.match(local.stderr, /draft requires a GitHub\/GitLab session slug/);
});

test("a malformed second anchor prevents staging any event in the batch", () => {
  const invalid = sync("debate", "/tmp/local-only.json", [finding, { ...finding, line: 0, content: "[R-002][finding][E-002] Bad target" }]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Invalid diff anchor/);
});

async function observe(fn) {
  for (let i = 0; i < 40; i++) {
    const result = fn();
    if (result) return result;
    await setTimeout(100);
  }
  assert.fail("tuicr did not expose the expected active session or redraw");
}

test("a live tuicr pane shows each role; retries keep native IDs and preserve user notes", { skip: !tuicrBin }, async (t) => {
  const root = mkdtempSync(join(tmpdir(), "ai-kit-team-review-"));
  const home = join(root, "home");
  const repo = join(root, "repo");
  mkdirSync(home);
  mkdirSync(repo);
  const env = { HOME: home, XDG_CONFIG_HOME: home, XDG_DATA_HOME: home, PATH: `${tuicrBin}${delimiter}${process.env.PATH}`, TERM: "xterm-256color" };
  const options = { cwd: repo, env, encoding: "utf8" };
  const run = (command, ...args) => execFileSync(command, args, options);
  const tmux = (...args) => run("tmux", "-S", join(root, "tmux.sock"), "-f", "/dev/null", ...args);
  t.after(() => {
    try { tmux("kill-server"); } catch {}
    rmSync(root, { force: true, recursive: true });
  });
  run("git", "init", "-q");
  run("git", "config", "user.email", "fixture@example.invalid");
  run("git", "config", "user.name", "Fixture");
  writeFileSync(join(repo, "code.txt"), "old branch\n");
  run("git", "add", "code.txt");
  run("git", "commit", "-qm", "base");
  writeFileSync(join(repo, "code.txt"), "new branch\n");
  run("git", "commit", "-qam", "head");
  tmux("new-session", "-d", "-x", "140", "-y", "36", "-c", repo, "tuicr", "--no-update-check", "-r", "HEAD^..HEAD");
  const session = await observe(() => JSON.parse(run("tuicr", "review", "list", "--repo", repo)).find(row => row.active));
  assert.equal(session.kind, "local");
  assert.ok(session.path.startsWith(home));
  run("tuicr", "review", "add", "--session", session.path, "--username", "Owner", "Keep this user note");
  const rows = [finding, { ...finding, author: "Critic", content: "[R-001][challenge][E-002] Verify the second path" }];
  const first = sync("debate", session.path, rows, options);
  assert.equal(first.status, 0, first.stderr);
  await observe(() => /Verify the second path/.test(tmux("capture-pane", "-p")));
  const firstComments = JSON.parse(first.stdout);
  assert.deepEqual(firstComments.map(row => [row.author, row.side, row.start_line]), [["Theorist", "old", 1], ["Critic", "old", 1]]);
  assert.deepEqual(JSON.parse(sync("debate", session.path, rows, options).stdout), firstComments);
  const conflict = sync("debate", session.path, [{ ...finding, line: 2 }], options);
  assert.equal(conflict.status, 1);
  assert.match(conflict.stderr, /Conflicting tuicr comment/);
  const all = JSON.parse(run("tuicr", "review", "comments", "--session", session.path));
  assert.deepEqual(all.map(row => row.author).sort(), ["Critic", "Owner", "Theorist"]);
});
