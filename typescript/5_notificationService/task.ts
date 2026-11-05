export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  total: number;
}

export interface Preferences {
  channel: "email" | "sms";
  email: string;
  phone?: string;
}

/**
 * External system (query): retrieves order data from the orders database.
 * Asynchronous — returns a Promise, like any real database or HTTP call.
 * You cannot modify this interface — stub it in your tests.
 */
export interface OrderRepository {
  findById(orderId: string): Promise<Order | null>;
}

/**
 * External system (query): retrieves a customer's notification preferences
 * and contact details. Returns null if the customer has never set any.
 * You cannot modify this interface — stub it in your tests.
 */
export interface CustomerPreferences {
  getPreferences(customerId: string): Preferences | null;
}

/**
 * External system (query): renders a named message template with data.
 * You cannot modify this interface — stub it in your tests.
 */
export interface TemplateEngine {
  render(templateName: string, data: Record<string, string>): string;
}

/**
 * External system (command): delivers notifications.
 * You cannot modify this interface — mock it in your tests and assert on it.
 */
export interface NotificationSender {
  sendEmail(to: string, subject: string, body: string): void;
  sendSms(to: string, body: string): void;
}
