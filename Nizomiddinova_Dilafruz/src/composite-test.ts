
import { ConsoleChannel } from "./channels/ConsoleChannel.js";
import { UserRecipient } from "./recipients/UserRecipient.js";
import { RecipientGroup } from "./recipients/RecipientGroup.js";

const channel = new ConsoleChannel();

const user1 = new UserRecipient(
  "Dilafruz",
  "+998901111111",
  channel
);

const user2 = new UserRecipient(
  "Ali",
  "+998902222222",
  channel
);

const user3 = new UserRecipient(
  "Malika",
  "+998903333333",
  channel
);

const studentsGroup = new RecipientGroup("Students");

studentsGroup.add(user1);
studentsGroup.add(user2);
studentsGroup.add(user3);

studentsGroup.send(
  "Welcome to NotifyHub! New announcement is available."
);
