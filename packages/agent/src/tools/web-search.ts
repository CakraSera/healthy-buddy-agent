import { createTool } from "@anvia/core";
import z from "zod";
import { tavily } from "@tavily/core";

const tavilyClient = tavily({
  apiKey: process.env.TAVILY_API_KEY || "",
});

export function createWebTools() {
  const searchWeb = createTool({
    name: "searchWeb",
    description: "Search the web for information.",
    input: z.object({
      query: z.string().describe("The search query to look up."),
    }),
    execute: async (args) => {
      return await tavilyClient.search(args.query, {
        searchDepth: "advanced",
        includeAnswer: true,
        includeRawContent: "markdown",
        includeImages: true,
      });
    },
  });

  const scrapUrl = createTool({
    name: "scrapUrl",
    description: "Scrap a URL for information.",
    input: z.object({
      url: z.string().describe("The URL to scrap."),
    }),
    execute: async (args) => {
      return await tavilyClient.extract([args.url]);
    },
  });

  return [searchWeb, scrapUrl];
}
