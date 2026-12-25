import { existsSync, openAsBlob, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { API, ROOT, stop } from "./common.mjs";

// Talking to OvozAI with the person's own key. `npm run connect` puts it into .env, which stays on this computer.

const ENV = path.join(ROOT, ".env");
const LINE = /^OVOZAI_API_KEY=(.*)$/m;

export function savedKey() {
  const file = existsSync(ENV) ? readFileSync(ENV, "utf8") : "";
  return process.env.OVOZAI_API_KEY || file.match(LINE)?.[1].trim() || null;
}

export function saveKey(key) {
  const file = existsSync(ENV) ? readFileSync(ENV, "utf8") : "";
  const line = `OVOZAI_API_KEY=${key}`;
  writeFileSync(ENV, LINE.test(file) ? file.replace(LINE, line) : `${file}${file && !file.endsWith("\n") ? "\n" : ""}${line}\n`, { mode: 0o600 });
}

export class Refused extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const pause = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

/** A request to the API. When OvozAI is busy it waits and asks again; a request that may have been taken is never sent twice. */
export async function ask(where, { body, key = savedKey(), patience = 4 } = {}) {
  if (!key) stop("OvozAI isn't connected yet: npm run connect");
  for (let time = 1; ; time++) {
    const answer = await fetch(`${API}/v1${where}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${key}`, ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}) },
      body: body instanceof FormData ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(300_000),
    }).catch((error) => {
      throw new Refused(0, "no_answer", `OvozAI didn't answer (${error.message}).`);
    });
    if (answer.ok) return answer.json();
    const { error = {} } = await answer.json().catch(() => ({}));
    if ([429, 503].includes(answer.status) && time < patience) {
      await pause(15 * time);
      continue;
    }
    throw new Refused(answer.status, error.code, answer.status === 401 ? "OvozAI doesn't know this key any more. Connect again: npm run connect" : (error.message ?? `OvozAI answered ${answer.status}.`));
  }
}

export const balance = (key) => ask("/balance", { key });

/** When every word is said in the person's own recording. */
export async function listen(file) {
  const body = new FormData();
  body.set("file", await openAsBlob(file), path.basename(file));
  body.set("model", "ovozai");
  body.set("response_format", "verbose_json");
  body.append("timestamp_granularities[]", "word");
  return ask("/audio/transcriptions", { body });
}

/** A clip takes a minute or so: asks until it's done. */
export async function finished(file) {
  for (const until = Date.now() + 15 * 60_000; !["completed", "failed"].includes(file.status); ) {
    if (Date.now() > until) throw new Refused(0, "slow", `It's taking too long. Its id is ${file.id}.`);
    await pause(6);
    file = await ask(`/files/${file.id}`);
  }
  if (file.status === "failed") throw new Refused(0, file.error?.code, file.error?.message ?? "It didn't work this time.");
  return file;
}
