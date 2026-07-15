import { createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';

const client = createClient({
  chain: studionet,
  transport: 'https://studio.genlayer.com/api',
});

const run = async () => {
  try {
    const address = '0xb2DF66D2fD2EA8D35c64d326a03AA72D1c445ed7';
    console.log("Checking contract status for:", address);
    const count = await client.readContract({
      address,
      functionName: 'get_next_game_id',
      args: [],
    });
    console.log("Success! count is:", count.toString());
  } catch (e) {
    console.error("Failed to read contract:", e.message || e);
  }
};

run();
