export interface Recipient {
    getRecipients(): string[];
}

// Composite: foydalanuvchi va guruhlarga xabar yuborish
export class User implements Recipient {
    constructor(
        public name: string,
        private phone: string
    ) {}

    getRecipients(): string[] {
        return [this.phone];
    }
}

export class Group implements Recipient {
    private members: Recipient[] = [];

    constructor(public name: string) {}

    add(member: Recipient): void {
        this.members.push(member);
    }

    getRecipients(): string[] {
        return this.members.flatMap(
            member => member.getRecipients()
        );
    }
}