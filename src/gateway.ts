import { ProtocolTranslator } from "./translator";
import { ProtocolType, GatewayConfig } from "./types";

export class AgentGateway {
  private translator: ProtocolTranslator;
  private config: GatewayConfig;

  constructor(config: Partial<GatewayConfig> = {}) {
    this.translator = new ProtocolTranslator();
    this.config = {
      defaultProtocol: 'agent-json',
      allowedProtocols: ['fipa-acl', 'agent-json', 'standard-http'],
      enableValidation: true,
      logLevel: 'info',
      ...config
    };
  }

  async handleIncoming(message: any, sourceProtocol: ProtocolType, targetProtocol: ProtocolType): Promise<any> {
    this.log(`Incoming message on ${sourceProtocol} for ${targetProtocol}`);
    
    try {
      if (!this.config.allowedProtocols.includes(sourceProtocol)) {
        throw new Error(`Protocol ${sourceProtocol} is not allowed`);
      }

      const translated = this.translator.translate(message, sourceProtocol, targetProtocol);
      this.log(`Successfully translated message to ${targetProtocol}`);
      return translated;
    } catch (error) {
      this.log(`Translation failed: ${error}`, 'error');
      throw error;
    }
  }

  private log(message: string, level: string = 'info') {
    const levels = ['debug', 'info', 'warn', 'error'];
    if (levels.indexOf(level) >= levels.indexOf(this.config.logLevel)) {
      console.log(`[GATEWAY] [${level.toUpperCase()}] ${message}`);
    }
  }

  // Example method to simulate a complex multi-step translation with validation
  async processBatch(messages: { raw: any, from: ProtocolType, to: ProtocolType }[]): Promise<any[]> {
    this.log(`Processing batch of ${messages.length} messages`);
    const results = [];
    for (const msg of messages) {
      try {
        const result = await this.handleIncoming(msg.raw, msg.from, msg.to);
        results.push({ success: true, data: result });
      } catch (e) {
        results.push({ success: false, error: String(e) });
      }
    }
    return results;
  }

  // Capability discovery for other agents
  getCapabilities() {
    return {
      name: "Agent Protocol Gateway",
      version: "1.0.0",
      supportedProtocols: this.config.allowedProtocols,
      features: [
        "Bidirectional FIPA-ACL translation",
        "Agent-JSON versioning support",
        "Semantic metadata mapping",
        "Batch processing",
        "Protocol validation"
      ]
    };
  }
}
