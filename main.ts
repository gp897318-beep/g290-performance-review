// Funniest One-Line Performance Review
// Writes the one-line performance review to /output/entry.txt and validates
// it against the competition gate (1-140 characters, non-whitespace, one line).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const REVIEW =
  "Strengths: bold vision, zero follow-through. Weaknesses: reads my replies. Recommendation: promote before he reads this.";

// Gate constants for this competition (see RULES.txt: 1-140 chars, one line).
const MIN_CHARS = 1;
const MAX_CHARS = 140;
const EXPECTED_CHARS = 120;
const EXPECTED_WORDS = 15;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

interface GateFailure {
  check: string;
  detail: string;
}

function checkGate(text: string): GateFailure[] {
  const failures: GateFailure[] = [];
  if (text.trim().length === 0) {
    failures.push({ check: "non-empty", detail: "entry is empty or only whitespace" });
  }
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    failures.push({
      check: "length",
      detail: `entry is ${text.length} characters, gate is ${MIN_CHARS}-${MAX_CHARS}`,
    });
  }
  if (text.length !== EXPECTED_CHARS) {
    failures.push({
      check: "exact-chars",
      detail: `expected ${EXPECTED_CHARS} characters, got ${text.length}`,
    });
  }
  const words = wordCount(text);
  if (words !== EXPECTED_WORDS) {
    failures.push({
      check: "word-count",
      detail: `expected ${EXPECTED_WORDS} words, got ${words}`,
    });
  }
  if (text !== text.trim()) {
    failures.push({ check: "no-edge-whitespace", detail: "entry has leading or trailing whitespace" });
  }
  if (/\n/.test(text)) {
    failures.push({ check: "single-line", detail: "entry must be a single line" });
  }
  if (/ {2,}/.test(text)) {
    failures.push({ check: "single-spacing", detail: "entry has double spaces" });
  }
  return failures;
}

function validateGate(text: string): void {
  const failures = checkGate(text);
  if (failures.length > 0) {
    const report = failures.map((f) => `${f.check}: ${f.detail}`).join("; ");
    throw new Error(`gate failed (${failures.length}): ${report}`);
  }
}

validateGate(REVIEW);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", REVIEW, "utf8");

// Read back and confirm the file on disk is byte-identical to the review:
// a stray newline or encoding slip would change the judged text.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== REVIEW) {
  throw new Error(
    `entry.txt mismatch: wrote ${REVIEW.length} chars, read back ${written.length}`,
  );
}

console.log(
  `wrote /output/entry.txt (${REVIEW.length} chars, ${wordCount(REVIEW)} words)`,
);
