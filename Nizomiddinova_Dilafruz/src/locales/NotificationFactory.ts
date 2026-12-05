export interface Template {
  render(text: string): string;
  getMessage(): string;
}

/** Abstract Factory: creates one consistent language family of notification templates. */
export interface NotificationFactory {
  createAlert(): Template;
  createReminder(): Template;
  createPromotion(): Template;
}

const uzAlert = { 
  render: (text: string) => `⚠️ DIQQAT: ${text}`,
  getMessage: () => 'Uzbek alert message'
};
const uzReminder = { 
  render: (text: string) => `⏰ ESLATMA: ${text}`,
  getMessage: () => 'Uzbek reminder message'
};
const uzPromo = { 
  render: (text: string) => `🎉 AKSIYA: ${text}`,
  getMessage: () => 'Uzbek promotion message'
};

export class UzbekNotificationFactory implements NotificationFactory {
  createAlert(): Template { return uzAlert; }
  createReminder(): Template { return uzReminder; }
  createPromotion(): Template { return uzPromo; }
}

export class RussianNotificationFactory implements NotificationFactory {
  createAlert(): Template { return { 
    render: text => `⚠️ ВНИМАНИЕ: ${text}`,
    getMessage: () => 'Russian alert message'
  }; }
  createReminder(): Template { return { 
    render: text => `⏰ НАПОМИНАНИЕ: ${text}`,
    getMessage: () => 'Russian reminder message'
  }; }
  createPromotion(): Template { return { 
    render: text => `🎉 АКЦИЯ: ${text}`,
    getMessage: () => 'Russian promotion message'
  }; }
}

export class EnglishNotificationFactory implements NotificationFactory {
  createAlert(): Template { return { 
    render: text => `⚠️ ALERT: ${text}`,
    getMessage: () => 'English alert message'
  }; }
  createReminder(): Template { return { 
    render: text => `⏰ REMINDER: ${text}`,
    getMessage: () => 'English reminder message'
  }; }
  createPromotion(): Template { return { 
    render: text => `🎉 PROMOTION: ${text}`,
    getMessage: () => 'English promotion message'
  }; }
}
