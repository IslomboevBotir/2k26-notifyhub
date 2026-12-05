
import { SmsAdapter } from "./channels/SmsAdapter.js";
import { LegacySmsService } from "./channels/LegacySmsService.js";
import { AlertNotification } from "./notifications/AlertNotification.js";

const oldSmsSystem = new LegacySmsService();

const smsAdapter = new SmsAdapter(oldSmsSystem);

const alert = new AlertNotification(smsAdapter);

alert.send("+998901234567");
