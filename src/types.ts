/**
 * Core type definitions for the Agent Protocol Gateway
 */

export type ProtocolType = 'fipa-acl' | 'agent-json' | 'standard-http';

export interface AgentMessage {
  id: string;
  sender: string;
  receiver: string;
  content: any;
  timestamp: string;
  metadata: Record<string, any>;
  protocol: ProtocolType;
}

export interface FipaAclMessage {
  performative: string;
  sender: string;
  receiver: string;
  content: string;
  language?: string;
  ontology?: string;
  replyWith?: string;
  inReplyTo?: string;
  replyBy?: string;
}

export interface AgentJsonMessage {
  version: string;
  from: string;
  to: string;
  payload: {
    type: string;
    data: any;
  };
  trace_id: string;
  sent_at: string;
}

export interface ProtocolAdapter<T> {
  type: ProtocolType;
  parse(raw: any): AgentMessage;
  serialize(message: AgentMessage): T;
  validate(raw: any): boolean;
}

export interface TranslationRule {
  sourceProtocol: ProtocolType;
  targetProtocol: ProtocolType;
  mapField(field: string, value: any): any;
}

export interface GatewayConfig {
  defaultProtocol: ProtocolType;
  allowedProtocols: ProtocolType[];
  enableValidation: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}
