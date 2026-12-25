#!/usr/bin/env node
/**
 * What this project's tada setup looks like on disk. Reads only, and never prints
 * a token or any other value it finds beside one: just whether it is there.
 *
 *   node check.mjs [project folder]
 *
 * One line per item: OK, MISSING (needed, not there), BROKEN (there, and wrong)
 * or OFF (optional and not in use). Whether the connection itself works is the
 * agent's to check, with the tada tools.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SERVER_URL = "https://mcp.tada-ai.app/mcp";
/** Where a project records that it doesn't want test runs sent. */
export const CHOICES_FILE = ".claude/tada.json";
const TOKEN = /tada_[A-Za-z0-9]{8}_[A-Za-z0-9]{32}/;

const git = (root, args) => {
  try {
    return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024 }).trim();
  } catch {
    return null;
  }
};

/** A JSON file: its value, undefined if there is no file, null if it can't be read. */
function readJson(path) {
  if (!existsSync(path)) return undefined;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

/** The names set in a .env file, never their values. A blank one counts as unset. */
function envNames(path) {
  if (!existsSync(path)) return [];
  return [...readFileSync(path, "utf8").matchAll(/^\s*(?:export\s+)?([A-Z_]+)[ \t]*=[ \t]*(\S)/gm)]
    .filter(([, , first]) => first !== "#")
    .map(([, name]) => name);
}

/** The project's folders, root first: each one that holds a file git doesn't ignore,
 *  and those above it. That reaches an app in a subfolder and skips node_modules
 *  and build output. Outside git, only the root. */
function projectFolders(root) {
  const folders = new Set(["."]);
  for (const file of (git(root, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"]) ?? "").split("\0")) {
    for (let dir = dirname(file); !folders.has(dir); dir = dirname(dir)) folders.add(dir);
  }
  return [...folders];
}

const header = (server, name) => Object.entries(server?.headers ?? {}).find(([k]) => k.toLowerCase() === name)?.[1];
/** tada's entry among some MCP servers: by address, else by name. */
const tadaIn = (servers) => {
  const all = Object.entries(servers ?? {});
  return all.find(([, s]) => s?.url === SERVER_URL) ?? all.find(([name]) => name === "tada");
};

export function check(folder, { home = homedir(), env = process.env } = {}) {
  const root = git(folder, ["rev-parse", "--show-toplevel"]) || resolve(folder);
  const found = [];
  const say = (state, item, detail) => found.push({ state, item, detail });

  // The board this project works on.
  const config = readJson(join(root, ".mcp.json"));
  const [name, server] = tadaIn(config?.mcpServers) ?? [];
  if (config === null) say("BROKEN", "connection", ".mcp.json isn't valid JSON, so none of its servers load");
  else if (!server) say("MISSING", "connection", "no tada server in this project's .mcp.json");
  else if (server.url !== SERVER_URL) say("BROKEN", "connection", `'${name}' in .mcp.json doesn't point at ${SERVER_URL}`);
  else if (server.type !== "http") say("BROKEN", "connection", `'${name}' in .mcp.json needs "type": "http"`);
  else say("OK", "connection", `'${name}' in .mcp.json points at the hosted server`);

  const board = header(server, "x-tada-board");
  if (server) say(board ? "OK" : "MISSING", "board", board ? `this project works on '${board}'` : "no X-Tada-Board header, so every tool has to be told which board");

  // A sign-in is each person's own, so a token here is one everybody shares.
  if (TOKEN.test(JSON.stringify(server ?? {}))) {
    say("BROKEN", "secrets", "a tada token is written into .mcp.json. Take it out, and revoke it in tada, under API tokens in the avatar menu");
  }
  const leaked = (git(root, ["grep", "-lE", TOKEN.source]) ?? "").split("\n").filter((f) => f && f !== ".mcp.json");
  if (leaked.length) say("BROKEN", "secrets", `a tada token is in a file git tracks: ${leaked.join(", ")}. Take it out and revoke it in tada`);

  // A private entry on this machine replaces the project's whole, header and all.
  const personal = readJson(join(home, ".claude.json"));
  const real = existsSync(root) ? realpathSync(root) : root;
  const local = tadaIn((personal?.projects?.[root] ?? personal?.projects?.[real])?.mcpServers);
  if (local && server) {
    const same = local[1]?.url === server.url && header(local[1], "x-tada-board") === board;
    if (!same) say("BROKEN", "override", `a private '${local[0]}' entry on this machine hides the project's. Remove it: claude mcp remove ${local[0]} -s local`);
  }

  // Test runs, which are optional.
  const choices = readJson(join(root, CHOICES_FILE));
  // An uploader reads its own folder's env files and the shell, so a token in one
  // folder and a board in another don't make a pair.
  const setups = projectFolders(root).map((dir) => {
    const files = [".env.local", ".env"].map((f) => ({ f: join(dir, f), names: envNames(join(root, dir, f)) }));
    const from = (key) => (env[key] ? "the shell" : files.find(({ names }) => names.includes(key))?.f);
    return { files, token: from("TADA_TOKEN"), board: from("TADA_TEST_RUNS_BOARD") };
  });
  const files = setups.flatMap((s) => s.files);
  const { token, board: runsBoard } = setups.find((s) => s.token && s.board) ?? setups.find((s) => s.token || s.board) ?? {};
  if (choices === null) say("BROKEN", "test runs", `${CHOICES_FILE} isn't valid JSON`);
  else if (choices?.testRuns === false) say("OFF", "test runs", `turned off in ${CHOICES_FILE}: don't offer them`);
  else if (!token && !runsBoard) say("OFF", "test runs", "not set up. Offer them once");
  else if (!token) say("MISSING", "test runs", `TADA_TEST_RUNS_BOARD is set in ${runsBoard}, but there is no TADA_TOKEN with it`);
  else if (!runsBoard) say("MISSING", "test runs", `TADA_TOKEN is set in ${token}, but there is no TADA_TEST_RUNS_BOARD with it`);
  else say("OK", "test runs", `a token and a board are set, in ${[...new Set([token, runsBoard])].join(" and ")}`);
  for (const { f, names } of files) {
    if (names.includes("TADA_TOKEN") && git(root, ["rev-parse", "--git-dir"]) && git(root, ["check-ignore", f]) === null) {
      say("BROKEN", "secrets", `${f} holds a token and git doesn't ignore it. Add it to .gitignore`);
    }
  }
  return { root, found };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { root, found } = check(process.argv[2] ?? process.cwd());
  console.log(`tada setup in ${root}\n`);
  for (const { state, item, detail } of found) console.log(`${state.padEnd(8)} ${item}: ${detail}`);
}
