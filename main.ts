import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Tomorrow's BTC call, written 2026-12-08 ~09:00 CST.
// Context at writing: BTC ~$47,000 (Binance $46,950 at 00:53 UTC),
// Dec 7 close $47,185 after a +9.3% snapback off the Dec 5 washout
// low near $40,800, on ~$50B of 24h volume. One coherent thesis:
// the snapback chases higher while the washout low holds.
// Direction: long. Target: $49,500. Invalidation: an hourly close
// below $45,500, under the Dec 7 range low.
class BtcCall {
  private readonly direction = "Long";
  private readonly target = 49500;
  private readonly washoutLow = 40800;
  private readonly invalidation = 45500;

  private thesis(): string {
    // A long call only makes sense if the target sits above the
    // current price (~$47,000 at writing); otherwise it is not a call.
    if (this.target <= 47000) {
      throw new Error("long target must sit above the current price");
    }
    return `BTC runs to $${this.target.toLocaleString("en-US")} tomorrow as dip-buyers chase the Dec 7 snapback off the $${this.washoutLow.toLocaleString("en-US")} washout low, backed by $50B of volume`;
  }

  private killSwitch(): string {
    return `the call is dead on an hourly close below $${this.invalidation.toLocaleString("en-US")}`;
  }

  line(): string {
    return `${this.direction}. ${this.thesis()}; ${this.killSwitch()}.`;
  }
}

async function main(): Promise<void> {
  const call = new BtcCall();
  const text = call.line();
  if (text.length < 1 || text.length > 400) {
    throw new Error(`entry must be 1-400 chars, got ${text.length}`);
  }
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length < 1 || sentences.length > 2) {
    throw new Error(`entry must be 1-2 sentences, got ${sentences.length}`);
  }
  if (!text.includes("$") || !text.toLowerCase().includes("dead")) {
    throw new Error("entry must state a price path and an invalidation");
  }
  const outDir = "/output";
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "entry.txt"), text, "utf8");
  console.log(text);
}

await main();
