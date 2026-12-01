import { User, Group, Recipient } from "./Recipient";

function buildSeedRecipients(): Map<string, Recipient> {
    const map = new Map<string, Recipient>();

    const aziz = new User("Aziz", "+998901112233");
    const vali = new User("Vali", "+998903334455");
    const group301 = new Group("301-guruh").add(aziz).add(vali);

    const dilnoza = new User("Dilnoza", "+998907778899");
    const group302 = new Group("302-guruh").add(dilnoza);

    const course3 = new Group("3-kurs").add(group301).add(group302);

    for (const recipient of [aziz, vali, dilnoza, group301, group302, course3]) {
        map.set(recipient.getName(), recipient);
    }
    return map;
}

export const SEED_RECIPIENTS = buildSeedRecipients();
