/**
 * @pattern Composite (Structural Pattern - Bonus)
 * @purpose Qabul qiluvchilarni daraxtsimon tuzilmada boshqaradi:
 * `User` (barg/leaf) va `RecipientGroup` (konteyner/composite).
 * Guruhga yuborilgan xabar rekursiv ravishda ichidagi barcha foydalanuvchilarga yetib boradi.
 */

export interface UserContact {
  name: string;
  phone: string;
  telegram: string;
  email: string;
}

export interface Recipient {
  readonly name: string;
  resolveUsers(): UserContact[];
}

export class User implements Recipient {
  public readonly name: string;

  constructor(private readonly info: UserContact) {
    this.name = info.name;
  }

  public resolveUsers(): UserContact[] {
    return [this.info];
  }
}

export class RecipientGroup implements Recipient {
  private readonly members: Recipient[] = [];

  constructor(public readonly name: string, initialMembers: Recipient[] = []) {
    this.members.push(...initialMembers);
  }

  public add(member: Recipient): this {
    this.members.push(member);
    return this;
  }

  public remove(memberName: string): void {
    const idx = this.members.findIndex((m) => m.name === memberName);
    if (idx !== -1) {
      this.members.splice(idx, 1);
    }
  }

  public resolveUsers(): UserContact[] {
    const uniqueUsers = new Map<string, UserContact>();
    for (const member of this.members) {
      for (const user of member.resolveUsers()) {
        uniqueUsers.set(user.phone, user);
      }
    }
    return Array.from(uniqueUsers.values());
  }
}
