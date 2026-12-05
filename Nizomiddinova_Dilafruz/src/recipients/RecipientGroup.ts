import { RecipientComponent } from "./RecipientComponent.js";

export class RecipientGroup implements RecipientComponent {
  private recipients: RecipientComponent[] = [];

  constructor(private name: string) {}

  getName(): string {
    return this.name;
  }

  add(recipient: RecipientComponent): void {
    this.recipients.push(recipient);
  }

  remove(recipient: RecipientComponent): void {
    this.recipients = this.recipients.filter(
      item => item !== recipient
    );
  }

  getChildren(): RecipientComponent[] {
    return [...this.recipients];
  }

  send(message: string): void {
    console.log(`\n========== GROUP: ${this.name} ==========`);

    for (const recipient of this.recipients) {
      recipient.send(message);
    }
  }
}
