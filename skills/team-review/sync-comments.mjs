import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const commentFields = new Set(["content", "author", "file", "line", "start_line", "end_line", "side", "type"]);

function tuicr(args, input) {
  return JSON.parse(execFileSync("tuicr", ["review", ...args], { encoding: "utf8", input }));
}

function draftFields(comment) {
  return [comment.author, comment.content, comment.file ?? comment.path ?? null,
    comment.line ?? comment.start_line ?? null, comment.end_line ?? comment.line ?? comment.start_line ?? null,
    comment.side ?? "new", comment.type ?? comment.comment_type ?? "none"];
}

function key(comment) {
  return JSON.stringify(draftFields(comment));
}

function eventPrefix(content) {
  return /^\[R-\d+\]\[(?:finding|challenge|response|evidence|verdict)\]\[E-\d+\]/.exec(content)?.[0];
}

function readInput(mode) {
  const rows = JSON.parse(readFileSync(0, "utf8"));
  if (!Array.isArray(rows)) throw new Error("Expected an array of comment payloads");
  const seen = new Set();
  for (const row of rows) {
    if (!row || typeof row.content !== "string" || !row.content.trim() || typeof row.author !== "string" || !row.author.trim()) {
      throw new Error("A comment needs content and an explicit author");
    }
    if (Object.keys(row).some(field => !commentFields.has(field))) throw new Error("Use flat native comment fields");
    const start = row.line ?? row.start_line;
    if ((row.line !== undefined && row.start_line !== undefined)
      || (row.file !== undefined && (typeof row.file !== "string" || !row.file))
      || (start !== undefined && (!row.file || !Number.isSafeInteger(start) || start < 1))
      || (row.end_line !== undefined && (start === undefined || !Number.isSafeInteger(row.end_line) || row.end_line < start))
      || (row.side !== undefined && !["old", "new"].includes(row.side))) throw new Error("Invalid diff anchor");
    const prefix = eventPrefix(row.content);
    if (mode === "debate" && !prefix) throw new Error("Debate comments need a finding and event ID");
    if (mode === "draft" && prefix) throw new Error("Internal debate cannot be staged for a forge draft");
    const id = prefix ?? key(row);
    if (seen.has(id)) throw new Error("Duplicate input comment");
    seen.add(id);
  }
  return rows;
}

function sync(mode, session, intended) {
  const target = ["--session", session];
  const existing = tuicr(["comments", ...target]);
  const expected = new Set(intended.map(key));
  if (mode === "draft" && existing.some(row => row.lifecycle_state === "local_draft" && !expected.has(key(row)))) {
    throw new Error("Forge session already has unrelated local drafts; nothing was added");
  }
  const matched = intended.map(comment => {
    const prefix = eventPrefix(comment.content);
    const exact = key(comment);
    const rows = existing.filter(row => row.lifecycle_state === "local_draft"
      && (prefix ? eventPrefix(row.content) === prefix : key(row) === exact));
    if (rows.length > 1 || (rows[0] && key(rows[0]) !== exact)) {
      throw new Error(`Conflicting tuicr comment${prefix ? ` ${prefix}` : ""}; nothing was added`);
    }
    return rows[0];
  });
  return intended.map((comment, index) => matched[index] ?? tuicr(["add", ...target, "--input", "-"], JSON.stringify(comment)));
}

try {
  const [mode, session, ...extra] = process.argv.slice(2);
  if (!["debate", "draft"].includes(mode) || !session || extra.length) {
    throw new Error("Usage: node sync-comments.mjs debate|draft SESSION < comments.json");
  }
  if ((mode === "draft") !== /^(?:gh|gl):/.test(session) || (mode === "debate" && !session.endsWith(".json"))) {
    throw new Error("Debate requires an exact local session path; draft requires a GitHub/GitLab session slug");
  }
  console.log(JSON.stringify(sync(mode, session, readInput(mode)), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
