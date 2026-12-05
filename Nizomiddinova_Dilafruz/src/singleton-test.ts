
import { NotificationHistory } from "./core/NotificationHistory.js";

const history1 = NotificationHistory.getInstance();

history1.addRecord({
  recipient: "Dilafruz",
  type: "ALERT",
  message: "Important account alert!",
  date: new Date()
});

history1.addRecord({
  recipient: "+998901234567",
  type: "REMINDER",
  message: "Your event starts soon.",
  date: new Date()
});

const history2 = NotificationHistory.getInstance();

history2.addRecord({
  recipient: "Dilafruz",
  type: "PROMOTION",
  message: "Special discount available!",
  date: new Date()
});

console.log("Same instance:", history1 === history2);

history1.showHistory();
