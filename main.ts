// Boost X entry checker — make.fun bounty boost-x-daily-20261222-2000
// Node standard library only, no network calls.
// Reads POSTS.json beside this file, validates the entered X post URLs,
// and prints a short summary of the entry.
import { readFileSync } from "node:fs";

type PostsFile = { posts: string[] };

const MAX_POSTS = 4;
const STATUS_URL = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function loadPosts(): string[] {
  const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
  const data = JSON.parse(raw) as PostsFile;
  if (!Array.isArray(data.posts)) {
    throw new Error("POSTS.json must contain a \"posts\" array of X post URLs.");
  }
  return data.posts;
}

function validate(posts: string[]): string[] {
  const problems: string[] = [];
  if (posts.length === 0) problems.push("no posts entered yet");
  if (posts.length > MAX_POSTS) {
    problems.push(`too many posts: ${posts.length} entered, bounty allows up to ${MAX_POSTS}`);
  }
  const seen = new Set<string>();
  const accounts = new Set<string>();
  for (const url of posts) {
    if (typeof url !== "string" || !STATUS_URL.test(url.trim())) {
      problems.push(`not an X status URL: ${String(url)}`);
      continue;
    }
    const match = url.trim().match(STATUS_URL);
    const account = (match?.[2] ?? "").toLowerCase();
    const id = match?.[3] ?? url;
    accounts.add(account);
    if (seen.has(id)) problems.push(`duplicate post: ${url}`);
    seen.add(id);
  }
  // The bounty requires every entered post to come from one public account.
  if (accounts.size > 1) {
    problems.push(
      `posts come from ${accounts.size} different X accounts (${[...accounts].join(", ")}); bounty allows one account`,
    );
  }
  return problems;
}

const posts = loadPosts().map((p) => (typeof p === "string" ? p.trim() : p));
const problems = validate(posts);

console.log("make.fun Boost X entry");
console.log(`Posts entered: ${posts.length} of ${MAX_POSTS}`);
posts.forEach((url, i) => console.log(`  ${i + 1}. ${url}`));

if (problems.length > 0) {
  console.log(`Problems to fix before submitting (${problems.length}):`);
  for (const problem of problems) console.log(`  - ${problem}`);
  if (posts.length > 0) process.exitCode = 1;
} else {
  console.log(
    "Entry looks valid: up to 4 unique X post URLs, all from one account.",
  );
}
