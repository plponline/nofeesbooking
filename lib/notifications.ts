import { prisma } from "@/lib/prisma";

interface SendNotificationInput {
  phone?: string;
  userId?: string;
  templateKey: string;
  channel: "SMS" | "WHATSAPP" | "EMAIL" | "PUSH";
  variables?: Record<string, string | number>;
}

/**
 * Central place every module calls to notify a vendor/customer.
 * Fills in the TODO(Module 10) comments left across Modules 2-9.
 * Logs every attempt to NotificationLog for a future admin history screen.
 */
export async function sendNotification(input: SendNotificationInput) {
  let success = true;
  let errorMessage: string | undefined;

  try {
    switch (input.channel) {
      case "SMS":
        await sendSms(input.phone!, input.templateKey, input.variables);
        break;
      case "WHATSAPP":
        await sendWhatsApp(input.phone!, input.templateKey, input.variables);
        break;
      case "PUSH":
        await sendPush(input.userId!, input.templateKey, input.variables);
        break;
      case "EMAIL":
        // Hook up SES/SendGrid here when transactional email is needed
        break;
    }
  } catch (err: any) {
    success = false;
    errorMessage = err.message;
  }

  await prisma.notificationLog.create({
    data: {
      recipientId: input.userId,
      phone: input.phone,
      channel: input.channel,
      templateKey: input.templateKey,
      payload: input.variables ?? {},
      success,
      errorMessage,
    },
  });

  return { success, errorMessage };
}

async function sendSms(phone: string, templateKey: string, variables?: Record<string, any>) {
  const message = renderTemplate(templateKey, variables);
  await fetch("https://control.msg91.com/api/v5/flow", {
    method: "POST",
    headers: { authkey: process.env.MSG91_AUTH_KEY || "", "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: `91${phone}`, message }),
  });
}

async function sendWhatsApp(phone: string, templateKey: string, variables?: Record<string, any>) {
  // Wired to the same WhatsApp Business API setup used for DHL Packers templates
  await fetch(`${process.env.WHATSAPP_API_URL}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template: { name: templateKey, language: { code: "en" }, components: buildWaComponents(variables) },
    }),
  });
}

async function sendPush(userId: string, templateKey: string, variables?: Record<string, any>) {
  const tokens = await prisma.deviceToken.findMany({ where: { userId } });
  if (tokens.length === 0) return;

  const { title, body } = renderPushContent(templateKey, variables);

  await fetch("https://fcm.googleapis.com/fcm/send", {
    method: "POST",
    headers: {
      Authorization: `key=${process.env.FCM_SERVER_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      registration_ids: tokens.map((t) => t.token),
      notification: { title, body },
    }),
  });
}

function renderTemplate(templateKey: string, variables?: Record<string, any>): string {
  const templates: Record<string, string> = {
    kyc_approved: "Your KYC has been approved! You can now start receiving job offers on No Fees Booking.",
    kyc_rejected: `Your KYC was not approved. Reason: ${variables?.reason ?? ""}. Please resubmit your documents.`,
    new_lead_offer: "New job available near you on No Fees Booking! Open the app to respond.",
    quotation_sent: "Your moving quotation is ready. Open the app to view and accept.",
    quotation_accepted: "Great news! The customer accepted your quotation. Booking confirmed.",
    booking_completed: "Your booking is marked complete. Please rate your experience!",
    payout_processed: `Your payout of ₹${variables?.amount ?? ""} has been processed.`,
  };
  return templates[templateKey] ?? "You have a new update on No Fees Booking.";
}

function renderPushContent(templateKey: string, variables?: Record<string, any>) {
  return { title: "No Fees Booking", body: renderTemplate(templateKey, variables) };
}

function buildWaComponents(variables?: Record<string, any>) {
  if (!variables) return [];
  return [
    {
      type: "body",
      parameters: Object.values(variables).map((v) => ({ type: "text", text: String(v) })),
    },
  ];
}
