import { ask } from "./ovozai.mjs";
import { stop } from "./common.mjs";

// npm run voices     the person's own cloned voices first, then the ready ones. styles.html plays the ready ones.

const { data } = await ask("/voices").catch((error) => stop(error.message));
for (const { id, name, cloned, gender, style } of data) console.log(cloned ? `  ${id}  ${name}, their own voice` : `  ${id.padEnd(14)}${gender}, ${style}`);
