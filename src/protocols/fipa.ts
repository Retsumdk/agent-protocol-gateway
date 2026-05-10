import { AgentMessage, FipaAclMessage, ProtocolAdapter, ProtocolType } from "../types";

export class FipaAclAdapter implements ProtocolAdapter<FipaAclMessage> {
  type: ProtocolType = 'fipa-acl';

  parse(raw: any): AgentMessage {
    if (!this.validate(raw)) {
      throw new Error("Invalid FIPA-ACL message format");
    }

    const fipa = raw as FipaAclMessage;
    return {
      id: fipa.replyWith || Math.random().toString(36).substring(7),
      sender: fipa.sender,
      receiver: fipa.receiver,
      content: fipa.content,
      timestamp: new Date().toISOString(),
      protocol: this.type,
      metadata: {
        performative: fipa.performative,
        language: fipa.language,
        ontology: fipa.ontology,
        inReplyTo: fipa.inReplyTo,
      }
    };
  }

  serialize(message: AgentMessage): FipaAclMessage {
    return {
      performative: message.metadata.performative || 'inform',
      sender: message.sender,
      receiver: message.receiver,
      content: typeof message.content === 'string' ? message.content : JSON.stringify(message.content),
      language: message.metadata.language,
      ontology: message.metadata.ontology,
      replyWith: message.id,
      inReplyTo: message.metadata.inReplyTo,
    };
  }

  validate(raw: any): boolean {
    return (
      typeof raw === 'object' &&
      raw !== null &&
      typeof raw.performative === 'string' &&
      typeof raw.sender === 'string' &&
      typeof raw.receiver === 'string' &&
      typeof raw.content === 'string'
    );
  }
}
