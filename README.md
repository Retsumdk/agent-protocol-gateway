# agent-protocol-gateway

Unified gateway translating between different agent communication protocols (e.g., FIPA, custom JSON)

## Features

- Production-ready code
- TypeScript/Python with full type safety
- Comprehensive error handling
- Built by Retsumdk

## Installation

```bash
git clone https://github.com/Retsumdk/agent-protocol-gateway.git
cd agent-protocol-gateway
bun install
```

## Usage

```bash
bun run src/index.ts --help
```

## Configuration

Create `config.json` (TypeScript) or `config.yaml` (Python) for custom settings.

## License

MIT License

---

Built by [Retsumdk](https://github.com/Retsumdk)

## What it actually does

Messages arrive in one agent protocol and leave in another. The gateway parses the source envelope, normalises it to the shared `AgentMessage` shape (`id`, `sender`, `receiver`, `content`, `timestamp`, `metadata`, `protocol`), then renders the target envelope — so a FIPA-ACL `REQUEST` can be read by a service that only speaks plain agent JSON.

Supported protocols: `fipa-acl`, `agent-json`, `standard-http` (default target: `agent-json`).

## Command line

```bash
bun run src/index.ts translate --from fipa-acl --to agent-json \
  --message '{"performative":"REQUEST","sender":"agent-alpha","receiver":"agent-beta","content":"ping"}'

bun run src/index.ts demo     # walks a FIPA message through the gateway
```

## Library

```ts
import { AgentGateway } from "./src/gateway";

const gateway = new AgentGateway({ defaultProtocol: "agent-json" });
const out = await gateway.handleIncoming(rawMessage, "fipa-acl", "agent-json");
const batch = await gateway.processBatch([{ raw: a, from: "fipa-acl", to: "agent-json" }]);
const caps = gateway.getCapabilities();
```

- `handleIncoming(message, sourceProtocol, targetProtocol)`
- `processBatch(messages)` — one pass over many messages
- `getCapabilities()` — the protocols and protocols pairs this instance can translate
- `ProtocolTranslator.registerAdapter(adapter)` — add a protocol without touching the gateway

## Tests

`bun test` — covers the FIPA and agent-JSON codecs plus gateway routing.

## What it does

`AgentGateway.handleIncoming(message, from, to)` translates a message between `fipa-acl`, `agent-json` and `standard-http`. Adapters live on `ProtocolTranslator`, so adding a protocol is a class, not an edit to the gateway.

```ts
import { AgentGateway } from "./src/gateway";

const gateway = new AgentGateway({ defaultProtocol: "agent-json" });

const asJson = await gateway.handleIncoming(
  { performative: "REQUEST", sender: "agent-alpha", receiver: "gateway-service", content: "ping" },
  "fipa-acl",
  "agent-json",
);

const back = await gateway.handleIncoming(asJson, "agent-json", "fipa-acl");
```

## API

| Call | Behaviour |
| --- | --- |
| `new AgentGateway(config)` | `defaultProtocol` (`agent-json`), `allowedProtocols`, `enableValidation`, `logLevel` |
| `handleIncoming(raw, from, to)` | One message, translated and validated |
| `processBatch([{ raw, from, to }])` | The same translation over a batch, in order |
| `getCapabilities()` | The protocols and adapters this gateway will accept |
| `new ProtocolTranslator()` | `registerAdapter(adapter)` and `translate(raw, from, to)`, for use without the gateway |

## Command line

```bash
bun run src/index.ts translate --from fipa-acl --to agent-json --message '{"performative":"REQUEST","sender":"a","receiver":"b","content":"ping"}'
bun run src/index.ts capabilities
bun run src/index.ts demo
```

`bun test` covers the module imports and a FIPA-ACL → agent-json → FIPA-ACL round trip.
