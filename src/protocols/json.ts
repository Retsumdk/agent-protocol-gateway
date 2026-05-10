import { AgentMessage, AgentJsonMessage, ProtocolAdapter, ProtocolType } from "../types";

export class AgentJsonAdapter implements ProtocolAdapter<AgentJsonMessage> {
  type: ProtocolType = 'agent-json';

  parse(raw: any): AgentMessage {
    if (!this.validate(raw)) {
      throw new Error("Invalid Agent-JSON message format");
    }

    const json = raw as AgentJsonMessage;
    return {
      id: json.trace_id,
      sender: json.from,
      receiver: json.to,
      content: json.payload.data,
      timestamp: json.sent_at,
      protocol: this.type,
      metadata: {
        version: json.version,
        payloadType: json.payload.type,
      }
    };
  }

  serialize(message: AgentMessage): AgentJsonMessage {
    return {
      version: message.metadata.version || '1.0',
      from: message.sender,
      to: message.receiver,
      payload: {
        type: message.metadata.payloadType || 'text',
        data: message.content,
      },
      trace_id: message.id,
      sent_at: message.timestamp,
    };
  }

  validate(raw: any): boolean {
    return (
      typeof raw === 'object' &&
      raw !== null &&
      typeof raw.version === 'string' &&
      typeof raw.from === 'string' &&
      typeof raw.to === 'string' &&
      typeof raw.payload === 'object' &&
      raw.payload !== null &&
      typeof raw.trace_id === 'string'
    );
  }
}
