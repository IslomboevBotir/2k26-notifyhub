
import { ConsoleChannel } from "./channels/ConsoleChannel.js";
import { FileChannel } from "./channels/FileChannel.js";

import { AlertNotification } from "./notifications/AlertNotification.js";
import { ReminderNotification } from "./notifications/ReminderNotification.js";
import { PromotionNotification } from "./notifications/PromotionNotification.js";

const consoleChannel = new ConsoleChannel();
const fileChannel = new FileChannel();

const alert = new AlertNotification(consoleChannel);
const reminder = new ReminderNotification(fileChannel);
const promotion = new PromotionNotification(consoleChannel);

alert.send("Dilafruz");
reminder.send("Dilafruz");
promotion.send("Dilafruz");
