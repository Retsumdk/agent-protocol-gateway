#!/usr/bin/env bun
/**
 * agent-protocol-gateway - Unified gateway translating between different agent communication protocols
 * Built by Retsumdk
 */

import { Command } from "commander";
import { AgentGateway } from "./gateway";
import { ProtocolType } from "./types";

async function main() {
  const gateway = new AgentGateway({ logLevel: 'info' });
  const program = new Command();

  program
    .name("agent-gateway")
    .description("Unified gateway translating between different agent communication protocols")
    .version("1.0.0");

  program
    .command("translate")
    .description("Translate a message between protocols")
    .requiredOption("-f, --from <protocol>", "Source protocol (fipa-acl, agent-json)")
    .requiredOption("-t, --to <protocol>", "Target protocol (fipa-acl, agent-json)")
    .requiredOption("-m, --message <json>", "Raw message as JSON string")
    .action(async (opts) => {
      try {
        const rawMessage = JSON.parse(opts.message);
        const result = await gateway.handleIncoming(
          rawMessage, 
          opts.from as ProtocolType, 
          opts.to as ProtocolType
        );
        console.log(JSON.stringify(result, null, 2));
      } catch (e) {
        console.error(`Translation error: ${e}`);
        process.exit(1);
      }
    });

  program
    .command("demo")
    .description("Run a demonstration of the gateway capabilities")
    .action(async () => {
      console.log("=== Agent Protocol Gateway Demo ===\n");
      
      const fipaMessage = {
        performative: "REQUEST",
        sender: "agent-alpha",
        receiver: "gateway-service",
        content: "QUERY_STATUS",
        language: "english",
        replyWith: "msg-001"
      };

      console.log("Source Message (FIPA-ACL):");
      console.log(JSON.stringify(fipaMessage, null, 2));
      console.log("\n--- Translating to Agent-JSON ---\n");

      const result = await gateway.handleIncoming(fipaMessage, 'fipa-acl', 'agent-json');
      console.log("Target Message (Agent-JSON):");
      console.log(JSON.stringify(result, null, 2));

      console.log("\n--- Translating back to FIPA-ACL ---\n");
      const backAgain = await gateway.handleIncoming(result, 'agent-json', 'fipa-acl');
      console.log("Restored Message (FIPA-ACL):");
      console.log(JSON.stringify(backAgain, null, 2));
      
      console.log("\nDemo completed successfully.");
    });

  program
    .command("capabilities")
    .description("Show gateway capabilities")
    .action(() => {
      console.log(JSON.stringify(gateway.getCapabilities(), null, 2));
    });

  program.parse(process.argv);
}

main().catch(console.error);
