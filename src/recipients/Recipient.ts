// Composite: User va Group bir xil Recipient interfeysiga ega, Group rekursiv ishlaydi
export interface Recipient {
    getName(): string;
    getAddresses(): string[];
}

export class User implements Recipient {
    private name: string;
    private address: string;

    constructor(name: string, address: string) {
        this.name = name;
        this.address = address;
    }

    getName(): string {
        return this.name;
    }

    getAddresses(): string[] {
        return [this.address];
    }
}

export class Group implements Recipient {
    private name: string;
    private children: Recipient[] = [];

    constructor(name: string) {
        this.name = name;
    }

    add(child: Recipient): this {
        this.children.push(child);
        return this;
    }

    getName(): string {
        return this.name;
    }

    getAddresses(): string[] {
        return this.children.flatMap(child => child.getAddresses());
    }
}
