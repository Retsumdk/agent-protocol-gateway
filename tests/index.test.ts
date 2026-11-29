import { describe, test, expect } from "bun:test";

describe("agent-protocol-gateway", () => {
  test("module loads", async () => {
    const gateway = await import("../src/gateway");
    const translator = await import("../src/translator");
    expect(typeof gateway.AgentGateway).toBe("function");
    expect(typeof translator.ProtocolTranslator).toBe("function");
  });

  test("translates a FIPA-ACL message to agent-json and back", async () => {
    const { AgentGateway } = await import("../src/gateway");
    const gw = new AgentGateway();
    const fipa = {
      performative: "REQUEST",
      sender: "agent-alpha",
      receiver: "gateway-service",
      content: "ping",
    };
    const asJson: any = await gw.handleIncoming(fipa, "fipa-acl", "agent-json");
    expect(asJson).toBeDefined();
    const back: any = await gw.handleIncoming(asJson, "agent-json", "fipa-acl");
    expect(back.sender).toBe("agent-alpha");
    expect(back.receiver).toBe("gateway-service");
  });
});
