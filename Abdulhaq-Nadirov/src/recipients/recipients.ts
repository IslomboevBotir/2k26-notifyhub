/*
 * Composite (bonus)
 *
 * User - barg (leaf), Group - konteyner. Guruh ichida userlar ham, boshqa guruhlar ham
 * bo'lishi mumkin: "3-kurs" -> "301-guruh", "302-guruh".
 * Bildirishnoma uchun farqi yo'q kimga yuborilyapti - hammasi Recipient,
 * getUsers() chaqiriladi va guruh o'zi rekursiv ravishda hamma odamlarni yig'ib beradi.
 */

export interface Recipient {
    readonly name: string;
    getUsers(): User[];
    tree(depth?: number): string[];
}

export class User implements Recipient {
    constructor(
        readonly name: string,
        readonly phone?: string,
        readonly telegram?: string
    ) {}

    getUsers(): User[] {
		return [this];
    }

    tree(depth = 0): string[] {
        const contacts = [this.phone, this.telegram].filter(Boolean).join(", ");
        return ["  ".repeat(depth) + "- " + this.name + (contacts ? ` (${contacts})` : "")];
    }
}

export class Group implements Recipient {
    private members: Recipient[] = [];

    constructor(readonly name: string) {}

    add(...items: Recipient[]): this {
        for (const item of items) {
            // guruhni o'ziga o'zini qo'shib qo'ysak cheksiz rekursiya bo'ladi
            if (item === this || (item instanceof Group && item.contains(this))) {
                throw new Error(`${item.name} ni ${this.name} ichiga qo'shib bo'lmaydi`);
            }
            this.members.push(item);
        }
        return this;
    }

    contains(r: Recipient): boolean {
        return this.members.some(m => m === r || (m instanceof Group && m.contains(r)));
    }

    getChildren(): Recipient[] {
        return [...this.members];
    }

    getUsers(): User[] {
        const result: User[] = [];
        for (const member of this.members) {
            for (const u of member.getUsers()) {
                // bitta odam 2 ta guruhda bo'lsa ham xabar bir marta boradi
                if (!result.includes(u)) result.push(u);
            }
        }
        return result;
    }

    tree(depth = 0): string[] {
        const lines = ["  ".repeat(depth) + "+ " + this.name];
        this.members.forEach(m => lines.push(...m.tree(depth + 1)));
        return lines;
    }
}


// qabul qiluvchilarni nomi bo'yicha qidirish (guruh nomi, to'liq ism yoki faqat ism)
export class RecipientDirectory {
    constructor(private readonly root: Group) {}

    find(name: string): Recipient | undefined {
        const key = name.trim().toLowerCase();
        if (!key) return undefined;
        return this.search(this.root, key);
    }

    names(): string[] {
        const out: string[] = [];
        const walk = (node: Recipient) => {
            out.push(node.name);
            if (node instanceof Group) node.getChildren().forEach(walk);
        };
        walk(this.root);
        return out;
    }

    print(): string[] {
        return this.root.tree();
    }

    private search(node: Recipient, key: string): Recipient | undefined {
        if (node.name.toLowerCase() === key) return node;
        if (node instanceof User && node.name.toLowerCase().split(" ")[0] === key) return node;

        if (node instanceof Group) {
            for (const child of node.getChildren()) {
                const found = this.search(child, key);
                if (found) return found;
            }
        }
        return undefined;
    }
}

// test uchun boshlangich malumotlar
export function createDefaultDirectory(): RecipientDirectory {
    const aziz = new User("Aziz Karimov", "+998901112233", "@aziz_k");
    const dilnoza = new User("Dilnoza Rahimova", "+998907778899", "@dilnoza_r");
    const jasur = new User("Jasur Toshmatov", "+99890123", "@jasur_t"); // raqami xato, sms o'tmaydi
    const malika = new User("Malika Yusupova", "+998935554466");        // telegrami yo'q

    const nodira = new User("Nodira Ergasheva", "+998977001122", "@nodira_e");
    const bobur = new User("Bobur Aliyev", "+998998887766", "@bobur_a");

    const g301 = new Group("301-guruh").add(aziz, dilnoza);
    const g302 = new Group("302-guruh").add(jasur, malika);
    const kurs3 = new Group("3-kurs").add(g301, g302);
    const teachers = new Group("O'qituvchilar").add(nodira, bobur);

    return new RecipientDirectory(new Group("Hammasi").add(kurs3, teachers));
}
