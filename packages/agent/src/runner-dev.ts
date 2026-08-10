// Preserved for runner
import { createAgent } from "./agent.js";
import { defaultModel } from "./providers/openai.js";
import { tracing } from "./tracing.js";

try {
  const agent = createAgent({
    agentId: "harness-agent",
    model: defaultModel,
    tracing: tracing,
  });

  const res = await agent
    .prompt("Help me to find about a Fable 5, price, and benchmark")
    .send();

  console.log(res.output);
  console.log(res.usage);
} catch (error) {
  //
} finally {
  tracing.flush();
}
