import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { API, number, stop } from "./common.mjs";
import { Refused, balance, saveKey, savedKey } from "./ovozai.mjs";

// npm run connect            opens OvozAI in the browser: the person signs in, presses Connect, and that's all
// npm run connect new        the same, for another account
// npm run connect ovz_…      with a key they made themselves on https://app.ovozai.uz
// The key goes into .env and is never printed.

const MINUTES = 14; // OvozAI holds the request for 15
const given = process.argv[2];

async function tell(key) {
  const { unlimited, available_credits, top_up_url } = await balance(key);
  console.log(`Connected to OvozAI. ${unlimited ? "Credits: unlimited." : `Credits: ${number(available_credits)}. More: ${top_up_url}`}`);
}

if (given && given !== "new") {
  if (!/^ovz_\S+$/.test(given)) stop("That isn't an OvozAI key: it starts with ovz_");
  await tell(given).catch((error) => stop(error.message));
  saveKey(given);
  process.exit(0);
}
if (savedKey() && given !== "new") {
  const works = await tell(savedKey()).then(() => true, (error) => (error instanceof Refused && error.status === 401 ? false : stop(error.message)));
  if (works) process.exit(0);
}

/** The page the browser ends on. */
const page = (good) => `<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OvozAI</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:20px/1.5 system-ui,sans-serif;background:#f4f2ee;color:#16151a;text-align:center}h1{font-size:44px;line-height:1.15;margin:0 0 12px}p{margin:0;color:#5c5866}</style>
<main><h1>${good ? "Ulandi" : "Ulanmadi"}</h1><p>${good ? "Bu oynani yopib, Claude&#8216;ga qayting." : "Claude&#8216;ga qayting va qaytadan urinib ko&#8216;ring."}</p><p>${good ? "Connected. Close this page and go back to Claude." : "Not connected. Go back to Claude and try again."}</p></main></html>`;

const state = randomBytes(16).toString("base64url");
const verifier = randomBytes(48).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");

let answered;
const answer = new Promise((done) => (answered = done));
const server = createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  if (url.pathname !== "/done" || url.searchParams.get("state") !== state) return response.writeHead(404).end();
  const code = url.searchParams.get("code");
  // The browser is told only when the key is really here.
  answered({ code, reply: (good) => response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", Connection: "close" }).end(page(good)) });
});
await new Promise((done, failed) => server.once("error", failed).listen(0, "127.0.0.1", done)).catch((error) => stop(`Couldn't listen on this computer: ${error.message}`));
const back = `http://127.0.0.1:${server.address().port}/done`;

const post = async (where, body, form) => {
  const reply = await fetch(`${API}${where}`, {
    method: "POST",
    headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" },
    body: form ? new URLSearchParams(body) : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  }).catch((error) => stop(`OvozAI didn't answer: ${error.message}`));
  const data = await reply.json().catch(() => ({}));
  return reply.ok ? data : Promise.reject(new Error(data.error_description ?? data.error ?? `OvozAI answered ${reply.status}.`));
};

const { client_id } = await post("/register", { client_name: "Video studio (Claude)", redirect_uris: [back], token_endpoint_auth_method: "none", grant_types: ["authorization_code"], response_types: ["code"] }).catch((error) => stop(error.message));
const query = new URLSearchParams({ client_id, redirect_uri: back, response_type: "code", code_challenge: challenge, code_challenge_method: "S256", state });
const start = await fetch(`${API}/authorize?${query}`, { redirect: "manual", signal: AbortSignal.timeout(30_000) }).catch((error) => stop(`OvozAI didn't answer: ${error.message}`));
const link = start.headers.get("location");
if (!link?.startsWith("https://")) stop(`OvozAI couldn't start the sign-in (${start.status}).`);

console.log(`Opening OvozAI in the browser. If it doesn't open, use this link on this computer:\n${link}\n\nWaiting for them to sign in and press Connect (${MINUTES} minutes)…`);
if (!process.env.OVOZAI_NO_BROWSER) {
  const [program, ...args] = process.platform === "darwin" ? ["open", link] : process.platform === "win32" ? ["rundll32", "url.dll,FileProtocolHandler", link] : ["xdg-open", link];
  spawn(program, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

const timer = setTimeout(() => stop("Nobody pressed Connect in time. Run npm run connect again when they're ready."), MINUTES * 60_000);
const { code, reply } = await answer;
clearTimeout(timer);
let problem = code ? null : "They didn't allow it on OvozAI's page. Run npm run connect again if that was a mistake.";
if (code) {
  try {
    const { access_token } = await post("/token", { grant_type: "authorization_code", code, redirect_uri: back, client_id, code_verifier: verifier }, true);
    if (!access_token) throw new Error("OvozAI sent no key.");
    saveKey(access_token);
    reply(true);
    await tell(access_token);
  } catch (error) {
    problem = `It didn't work: ${error.message}`;
  }
}
if (problem) reply(false);
server.close();
if (problem) stop(problem);
