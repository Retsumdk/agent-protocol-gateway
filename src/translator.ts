import { AgentMessage, ProtocolType, ProtocolAdapter } from "./types";
import { FipaAclAdapter } from "./protocols/fipa";
import { AgentJsonAdapter } from "./protocols/json";

export class ProtocolTranslator {
  private adapters: Map<ProtocolType, ProtocolAdapter<any>> = new Map();

  constructor() {
    this.registerAdapter(new FipaAclAdapter());
    this.registerAdapter(new AgentJsonAdapter());
  }

  registerAdapter(adapter: ProtocolAdapter<any>) {
    this.adapters.set(adapter.type, adapter);
  }

  translate(rawMessage: any, from: ProtocolType, to: ProtocolType): any {
    const sourceAdapter = this.adapters.get(from);
    const targetAdapter = this.adapters.get(to);

    if (!sourceAdapter) throw new Error(`Unsupported source protocol: ${from}`);
    if (!targetAdapter) throw new Error(`Unsupported target protocol: ${to}`);

    console.log(`Translating message from ${from} to ${to}...`);

    const internalMessage = sourceAdapter.parse(rawMessage);
    
    // Cross-protocol metadata mapping
    if (from === 'fipa-acl' && to === 'agent-json') {
      internalMessage.metadata.payloadType = this.mapFipaToPayload(internalMessage.metadata.performative);
    } else if (from === 'agent-json' && to === 'fipa-acl') {
      internalMessage.metadata.performative = this.mapPayloadToFipa(internalMessage.metadata.payloadType);
    }

    return targetAdapter.serialize(internalMessage);
  }

  private mapFipaToPayload(performative: string): string {
    const mapping: Record<string, string> = {
      'inform': 'data',
      'request': 'action',
      'query-if': 'query',
      'cfp': 'proposal',
      'propose': 'offer',
      'reject-proposal': 'rejection',
      'accept-proposal': 'acceptance',
      'failure': 'error',
    };
    return mapping[performative.toLowerCase()] || 'generic';
  }

  private mapPayloadToFipa(payloadType: string): string {
    const mapping: Record<string, string> = {
      'data': 'inform',
      'action': 'request',
      'query': 'query-if',
      'proposal': 'cfp',
      'offer': 'propose',
      'rejection': 'reject-proposal',
      'acceptance': 'accept-proposal',
      'error': 'failure',
    };
    return mapping[payloadType.toLowerCase()] || 'inform';
  }
}
