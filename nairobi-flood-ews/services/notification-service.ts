import { config } from "../config.ts";

interface Subscriber {
  phone?: string;
  email?: string;
  area: string;
  riskLevel: string;
}

export class NotificationService {
  private subscribers: Subscriber[] = [];
  
  async subscribe(phone: string, email: string, area: string) {
    this.subscribers.push({ phone, email, area, riskLevel: "low" });
    await this.saveSubscribers();
  }
  
  async sendAlert(area: string, riskLevel: string, message: string) {
    const affected = this.subscribers.filter(s => s.area === area);
    
    for (const sub of affected) {
      if (sub.phone) {
        await this.sendSMS(sub.phone, message);
      }
      if (sub.email) {
        await this.sendEmail(sub.email, "Flood Alert", message);
      }
    }
    
    console.log(`Sent ${affected.length} alerts for ${area}`);
  }
  
  private async sendSMS(phone: string, message: string) {
    // Use Twilio or Africa's Talking API
    console.log(`SMS to ${phone}: ${message}`);
    
    // Simulate API call
    // const response = await fetch("https://api.africastalking.com/version1/messaging", {
    //   method: "POST",
    //   headers: { "apiKey": config.africasTalkingKey },
    //   body: JSON.stringify({ to: phone, message })
    // });
  }
  
  private async sendEmail(to: string, subject: string, body: string) {
    console.log(`Email to ${to}: ${subject}`);
    
    // Simulate SMTP
    // const client = new SmtpClient();
    // await client.connect(config.smtpHost, config.smtpPort, config.smtpUser, config.smtpPass);
    // await client.send({ to, subject, content: body });
    // await client.close();
  }
  
  private async saveSubscribers() {
    await Deno.writeTextFile("./data/subscribers.json", JSON.stringify(this.subscribers, null, 2));
  }
  
  async loadSubscribers() {
    try {
      const data = await Deno.readTextFile("./data/subscribers.json");
      this.subscribers = JSON.parse(data);
    } catch {
      this.subscribers = [];
    }
  }
}

export const notificationService = new NotificationService();