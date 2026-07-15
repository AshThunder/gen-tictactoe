import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";

const RPC_URL = "https://studio.genlayer.com/api";
const client = createClient({
  chain: studionet,
  transport: RPC_URL,
});

async function main() {
  const hash = process.argv[2];
  if (!hash) {
    console.error("Please provide transaction hash");
    return;
  }

  console.log(`Inspecting transaction: ${hash}...`);
  const tx = await client.getTransaction({ hash });
  console.log(JSON.stringify(tx, null, 2));
}

main().catch(err => console.error(err));
