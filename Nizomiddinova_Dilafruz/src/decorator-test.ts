
import { SimpleMessage } from "./decorators/SimpleMessage.js";
import { TimestampDecorator } from "./decorators/TimestampDecorator.js";
import { SignatureDecorator } from "./decorators/SignatureDecorator.js";
import { PriorityDecorator } from "./decorators/PriorityDecorator.js";

const message = new SimpleMessage(
  "Your account has an important notification!"
);

const decoratedMessage = new PriorityDecorator(
  new SignatureDecorator(
    new TimestampDecorator(message)
  ),
  "HIGH"
);

console.log("\n========== DECORATED MESSAGE ==========");
console.log(decoratedMessage.getContent());
console.log("========================================");
