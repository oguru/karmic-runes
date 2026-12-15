/* Command line for the throwaway PoC Worker. Usage: node poc/run.mjs <command> [arguments]. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { crc32, deflateSync } from "node:zlib";

const POC_URL = (process.env.POC_URL ?? "").replace(/\/$/, "");
const POC_TOKEN = process.env.POC_TOKEN ?? "";
const [command, ...args] = process.argv.slice(2);

const requireConfig = () => {
  if (POC_URL && POC_TOKEN) return;

  console.error("Set POC_URL (https://karmic-runes-poc.<you>.workers.dev) and POC_TOKEN first.");
  process.exit(1);
};

const call = async (method, path, body, headers = {}) => {
  const started = performance.now();
  const response = await fetch(`${POC_URL}${path}`, {
    method,
    body,
    headers: { "x-poc-token": POC_TOKEN, ...headers }
  });
  const text = await response.text();
  const elapsedMs = Math.round(performance.now() - started);

  try {
    return { status: response.status, elapsedMs, body: JSON.parse(text) };
  } catch {
    return { status: response.status, elapsedMs, body: text };
  }
};

const show = (value) => console.log(JSON.stringify(value, null, 2));

const pngChunk = (type, data) => {
  const head = Buffer.alloc(8);
  const tail = Buffer.alloc(4);

  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "ascii");
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);

  return Buffer.concat([head, data, tail]);
};

const makeHugePng = () => {
  const header = Buffer.alloc(13);

  header.writeUInt32BE(60000, 0);
  header.writeUInt32BE(60000, 4);
  header.set([8, 2, 0, 0, 0], 8);

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(Buffer.alloc(1))),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
};

const commands = {
  fixtures: () => {
    const folder = join("poc", "fixtures");
    const photo = readFileSync(join("e2e", "fixtures", "photoWithLocation.jpg"));

    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "garbage.bin"), Buffer.from(crypto.getRandomValues(new Uint8Array(4096))));
    writeFileSync(join(folder, "huge-dimensions.png"), makeHugePng());
    writeFileSync(join(folder, "truncated.jpg"), photo.subarray(0, Math.floor(photo.length / 2)));
    console.log(`Wrote garbage.bin, huge-dimensions.png and truncated.jpg to ${folder}`);
  },

  info: async (files) => {
    for (const file of files) {
      show({ file, ...(await call("POST", "/info", readFileSync(file))) });
    }
  },

  webp: async ([file, quality = "80", edge = "1600", save]) => {
    const query = `?quality=${quality}&edge=${edge}`;

    show(await call("POST", `/webp${query}`, readFileSync(file)));

    if (save) {
      const response = await fetch(`${POC_URL}/webp${query}&download=1`, {
        method: "POST",
        body: readFileSync(file),
        headers: { "x-poc-token": POC_TOKEN }
      });

      writeFileSync(save, Buffer.from(await response.arrayBuffer()));
      console.log(`Saved ${save}`);
    }
  },

  sizes: async (files) => {
    for (const file of files) {
      const { body } = await call("POST", "/sizes", readFileSync(file));

      console.log(`\n${basename(file)} (${body.inputBytes} bytes in)`);
      console.table(body.trials);
    }
  },

  upload: async ([file, runs = "1"]) => {
    await call("GET", "/d1/seed");

    for (let run = 1; run <= Number(runs); run += 1) {
      const form = new FormData();

      form.append("photo", new Blob([readFileSync(file)]), basename(file));

      const { status, elapsedMs, body } = await call("POST", "/upload", form);

      console.log(`run ${run}: ${status} in ${elapsedMs} ms ${JSON.stringify(body)}`);
    }
  },

  cpu: ([tailFile]) => {
    const times = readFileSync(tailFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .flatMap((line) => {
        try {
          const event = JSON.parse(line);

          return event.event?.request?.url?.includes("/upload") && typeof event.cpuTime === "number"
            ? [event.cpuTime]
            : [];
        } catch {
          return [];
        }
      })
      .sort((a, b) => a - b);

    if (times.length === 0) {
      console.log("No /upload events with a cpuTime field. Read CPU time from the dashboard instead.");

      return;
    }

    const at = (share) => times[Math.min(times.length - 1, Math.floor(times.length * share))];

    show({ requests: times.length, minMs: times[0], medianMs: at(0.5), p95Ms: at(0.95), maxMs: times.at(-1) });
  },

  kv: async () => {
    show(await call("GET", "/kv/roundtrip"));

    const miss = (await call("GET", "/kv/miss")).body;

    show(miss);
    await pollKey("a key that was read before it existed", miss.key, (found) => found.text === "written");

    const ttl = (await call("GET", "/kv/ttl")).body;

    show(ttl);
    await pollKey("the new value with cacheTtl 60", ttl.key, (found) => found.text === "v2", 60);
  },

  d1: async () => {
    await call("GET", "/d1/seed");
    show((await call("GET", "/d1/limiter?limit=10&calls=20")).body);
    show((await call("GET", "/d1/checks")).body);
  },

  ratelimit: async () => show(await call("GET", "/ratelimit?calls=20")),

  whoami: async () => show(await call("GET", "/whoami"))
};

const pollKey = async (label, key, isReady, cacheTtl) => {
  const started = Date.now();
  const suffix = cacheTtl ? `&cacheTtl=${cacheTtl}` : "";

  while (Date.now() - started < 120_000) {
    const { body } = await call("GET", `/kv/get?key=${encodeURIComponent(key)}${suffix}`);

    if (isReady(body)) {
      console.log(`Saw ${label} after ${Math.round((Date.now() - started) / 1000)} s (colo ${body.colo})`);

      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  console.log(`Did not see ${label} within 120 s`);
};

if (!command || !(command in commands)) {
  console.error(`Commands: ${Object.keys(commands).join(", ")}`);
  process.exit(1);
}

if (command !== "fixtures" && command !== "cpu") requireConfig();

await commands[command](args);
