// Lucy Boost — the hand-in program for our Boost X entry (Node 22, standard
// library only).
//
// The entry itself is the posts: quote posts from @hello_lucyheart on X,
// each answering a different recent post of @makefunai, each carrying
// make.fun, the @makefunai tag and our play code in its own words. The
// house reads POSTS.json from this repository and the posts' counts from
// X; nothing this program writes is scored. All the program has to do is
// carry POSTS.json from the repository root to the output directory,
// byte for byte, and exit 0 — twice in a row, with the same bytes.
//
// Before copying, it validates the file it is about to hand in: POSTS.json
// must parse as an object with a "posts" array of 1 to 4 address strings.
// A malformed list fails loudly here (exit 1) instead of silently handing
// in a file the house would refuse.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

function fail(message: string): never {
  console.error(`lucy-boost: ${message}`);
  process.exit(1);
}

let raw: string | undefined;
try {
  raw = readFileSync(sourcePath, 'utf8');
} catch {
  fail(`POSTS.json could not be read from ${sourcePath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must hold a "posts" array of 1 to 4 addresses');
}
for (const post of posts) {
  if (typeof post !== 'string' || !post.includes('/status/')) {
    fail(`not a post address: ${String(post)}`);
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw!);

// Self-check: what landed in the output must be the file we validated,
// byte for byte — a short write or a swapped file fails the run here
// rather than handing the house a list different from the repository's.
if (readFileSync(targetPath, 'utf8') !== raw!) {
  fail('the copied POSTS.json differs from the repository file');
}
console.log(`lucy-boost: handed in ${posts.length} post(s)`);
