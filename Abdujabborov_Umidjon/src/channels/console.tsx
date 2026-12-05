/**
 * @pattern Bridge (Concrete Implementor)
 * @purpose Xabarni to'g'ridan-to'g'ri konsolga chiqarish kanali.
 */

import { Channel, DeliveryPayload } from "./base";

export class ConsoleChannel implements Channel {
  public readonly name = "console";

  public send(payload: DeliveryPayload): boolean {
    console.log(`[CONSOLE → ${payload.recipientName} (${payload.contact})] ${payload.formattedMessage}`);
    return true;
  }
}
