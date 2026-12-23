#!/usr/bin/env node
"use strict";

const chunks = [];

process.stdin.on("data", (chunk) => {
  chunks.push(chunk);
});

process.stdin.on("end", () => {
  let input = {};
  try {
    input = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    deny("Hook de MCP recebeu um JSON inválido.");
    return;
  }

  const server = String(input.mcp_server_name || "").toLowerCase();
  if (!server) {
    deny("Hook de MCP não identificou o servidor.");
    return;
  }

  if (server.includes("maptools") || server.includes("postman") || server.includes("pocket")) {
    deny("Este projeto trabalha só com o código e a documentação locais.");
    return;
  }

  process.stdout.write(JSON.stringify({ permission: "allow" }));
});

function deny(agentMessage) {
  process.stdout.write(
    JSON.stringify({
      permission: "deny",
      user_message: "Este projeto não usa esse MCP.",
      agent_message: agentMessage,
    }),
  );
}
