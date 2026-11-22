import { APP_CONFIG } from "./config";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Global Email dispatch abstraction.
 * Integrates with Resend API when RESEND_API_KEY is available, or logs cleanly
 * in development/test environments.
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = options.from || process.env.EMAIL_FROM || `${APP_CONFIG.name} <no-reply@${APP_CONFIG.domain}>`;

  // If Resend API key is not configured or in test mode, safely log email
  if (!apiKey || apiKey.startsWith("re_...") || apiKey === "your_resend_api_key_here") {
    console.log(`[Email Mock Dispatch] To: ${options.to} | Subject: "${options.subject}" | From: ${from}`);
    return {
      success: true,
      messageId: `mock_email_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]+>/g, ""),
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errorMsg = errData?.message || response.statusText;
      console.error("Resend API delivery error:", errorMsg);
      return { success: false, error: errorMsg };
    }

    const data = await response.json();
    return { success: true, messageId: data.id };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to dispatch email.";
    console.error("Email dispatch exception:", errorMsg);
    return { success: false, error: errorMsg };
  }
}

// ---------------------------------------------------------------------------
// Transactional Email Templates
// ---------------------------------------------------------------------------

export async function sendWelcomeEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
}): Promise<EmailResult> {
  const loginUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard`;
  return sendEmail({
    to: params.to,
    subject: `Welcome to ${APP_CONFIG.name} — ${params.restaurantName} is Ready`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #E11D48; margin-bottom: 8px;">Welcome to ${APP_CONFIG.name}!</h2>
        <p>Congratulations on setting up <strong>${params.restaurantName}</strong>.</p>
        <p>Your online menu and QR station is located at: <a href="${APP_CONFIG.baseUrl}/${params.slug}" style="color: #E11D48;">${APP_CONFIG.baseUrl}/${params.slug}</a></p>
        <p>Next steps: complete your restaurant profile, add menu items, generate table QR codes, and activate your subscription to start accepting orders.</p>
        <div style="margin: 28px 0;">
          <a href="${loginUrl}" style="background-color: #E11D48; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Open Restaurant Dashboard
          </a>
        </div>
        <p style="font-size: 12px; color: #78716C; margin-top: 32px; border-top: 1px solid #E7E5E4; padding-top: 16px;">
          Need help? Contact our support team at <a href="mailto:${APP_CONFIG.supportEmail}">${APP_CONFIG.supportEmail}</a>
        </p>
      </div>
    `,
  });
}

export async function sendStaffInviteEmail(params: {
  to: string;
  restaurantName: string;
  role: string;
  inviteUrl: string;
}): Promise<EmailResult> {
  const roleName = params.role.charAt(0).toUpperCase() + params.role.slice(1);
  return sendEmail({
    to: params.to,
    subject: `You've been invited to join ${params.restaurantName} on ${APP_CONFIG.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #E11D48; margin-bottom: 8px;">Team Invitation</h2>
        <p>You have been invited to join <strong>${params.restaurantName}</strong> as a <strong>${roleName}</strong>.</p>
        <p>Click below to accept the invitation and access the restaurant management station:</p>
        <div style="margin: 28px 0;">
          <a href="${params.inviteUrl}" style="background-color: #E11D48; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Accept Team Invitation
          </a>
        </div>
        <p style="font-size: 12px; color: #78716C; margin-top: 32px; border-top: 1px solid #E7E5E4; padding-top: 16px;">
          If you were not expecting this invitation, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendSubscriptionActivatedEmail(params: {
  to: string;
  restaurantName: string;
  planName: string;
  amountInr: number;
  invoiceNo: string;
}): Promise<EmailResult> {
  return sendEmail({
    to: params.to,
    subject: `Subscription Confirmed: ${params.restaurantName} is now LIVE on ${APP_CONFIG.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #15803D; margin-bottom: 8px;">Subscription Activated 🎉</h2>
        <p>Your subscription for <strong>${params.restaurantName}</strong> is now active!</p>
        <div style="background-color: #F5F5F4; padding: 16px; border-radius: 8px; margin: 20px 0; font-size: 14px;">
          <p style="margin: 4px 0;"><strong>Plan:</strong> ${params.planName}</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ₹${params.amountInr} (18% GST inclusive)</p>
          <p style="margin: 4px 0;"><strong>Invoice Reference:</strong> ${params.invoiceNo}</p>
        </div>
        <p>Your counter POS, live order kitchen screen, and dynamic QR customer table ordering are now fully unlocked.</p>
        <p style="font-size: 12px; color: #78716C; margin-top: 32px; border-top: 1px solid #E7E5E4; padding-top: 16px;">
          Official B2B tax invoices can be viewed and downloaded anytime from your Subscription & Billing settings.
        </p>
      </div>
    `,
  });
}

export async function sendPaymentFailedEmail(params: {
  to: string;
  restaurantName: string;
  gracePeriodDays: number;
}): Promise<EmailResult> {
  return sendEmail({
    to: params.to,
    subject: `Action Required: Payment Renewal Issue for ${params.restaurantName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #DC2626; margin-bottom: 8px;">Payment Renewal Issue</h2>
        <p>We were unable to process the monthly autopay renewal for <strong>${params.restaurantName}</strong>.</p>
        <p>A <strong>${params.gracePeriodDays}-day grace period</strong> has been applied to your account. Your POS and customer ordering will remain operational while you update your payment method.</p>
        <p>Please log in to your subscription dashboard to update your payment details and avoid service interruption:</p>
        <div style="margin: 28px 0;">
          <a href="${APP_CONFIG.baseUrl}/login" style="background-color: #DC2626; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Update Payment Method
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendPendingReminderEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
}): Promise<EmailResult> {
  const subUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard/subscription`;
  return sendEmail({
    to: params.to,
    subject: `Complete Your Activation: ${params.restaurantName} on ${APP_CONFIG.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #E11D48; margin-bottom: 8px;">Finish Activating Your Restaurant Station</h2>
        <p>You recently registered <strong>${params.restaurantName}</strong> on ${APP_CONFIG.name}.</p>
        <p>Your station is ready for launch! Start your 7-day free trial (₹0 today) to enable live orders, customer QR code ordering, and staff billing.</p>
        <div style="margin: 28px 0;">
          <a href="${subUrl}" style="background-color: #E11D48; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Start 7-Day Free Trial (₹0 Today)
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendTrialStartedEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
  trialEndsAt: string;
  firstChargeDate: string;
  firstChargeAmountInr: number;
}): Promise<EmailResult> {
  const dashboardUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard`;
  return sendEmail({
    to: params.to,
    subject: `Your 7-Day Free Trial has Started — ${params.restaurantName} is LIVE!`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #15803D; margin-bottom: 8px;">Your 7-Day Free Trial is Live 🎉</h2>
        <p>Welcome! <strong>${params.restaurantName}</strong> now has full, unrestricted access to all Cryemic features.</p>
        
        <div style="background-color: #F5F5F4; padding: 16px; border-radius: 8px; margin: 20px 0; font-size: 14px;">
          <p style="margin: 4px 0;"><strong>Today's Charge:</strong> ₹0 (Mandate Authorized)</p>
          <p style="margin: 4px 0;"><strong>Free Trial Period:</strong> 7 Days (Ends ${params.trialEndsAt})</p>
          <p style="margin: 4px 0;"><strong>First Billing Date:</strong> ${params.firstChargeDate}</p>
          <p style="margin: 4px 0;"><strong>First Charge Amount:</strong> ₹${params.firstChargeAmountInr}/month (18% GST inclusive)</p>
        </div>

        <p>Your live QR table ordering, counter POS, kitchen display, and digital billing are fully enabled right now.</p>
        <p>You can cancel auto-renewal at any time with 1 click from your Billing & Subscription dashboard before ${params.firstChargeDate} if Cryemic is not the right fit for your cafe.</p>

        <div style="margin: 28px 0;">
          <a href="${dashboardUrl}" style="background-color: #B8402A; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Open Live Restaurant Dashboard
          </a>
        </div>

        <p style="font-size: 12px; color: #78716C; margin-top: 32px; border-top: 1px solid #E7E5E4; padding-top: 16px;">
          Need assistance or onboarding help? Reach us at <a href="mailto:${APP_CONFIG.supportEmail}">${APP_CONFIG.supportEmail}</a> or WhatsApp ${APP_CONFIG.supportPhone}.
        </p>
      </div>
    `,
  });
}

export async function sendTrialEndingSoonEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
  daysRemaining: number;
  trialEndsAt: string;
  amountInr: number;
}): Promise<EmailResult> {
  const subUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard/subscription`;
  return sendEmail({
    to: params.to,
    subject: `3 Days Left in Your Free Trial — ${params.restaurantName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #E0A526; margin-bottom: 8px;">3 Days Left in Your Free Trial</h2>
        <p>Your 7-day free trial for <strong>${params.restaurantName}</strong> ends on <strong>${params.trialEndsAt}</strong> (${params.daysRemaining} days remaining).</p>
        <p>After the trial ends, your authorized recurring subscription of ₹${params.amountInr}/month will automatically begin on Day 8 to ensure uninterrupted operations at your counter and tables.</p>
        <p>If you wish to manage or cancel your auto-renewal, you can do so anytime before Day 8 with one click on your subscription settings:</p>
        <div style="margin: 28px 0;">
          <a href="${subUrl}" style="background-color: #1F1A17; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Review Subscription Settings
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendTrialPreDebitNoticeEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
  chargeDate: string;
  amountInr: number;
}): Promise<EmailResult> {
  const subUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard/subscription`;
  return sendEmail({
    to: params.to,
    subject: `Pre-Debit Courtesy Notice: Trial ends tomorrow for ${params.restaurantName} (₹${params.amountInr})`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #B8402A; margin-bottom: 8px;">Pre-Debit Notice: Trial Ends Tomorrow</h2>
        <p>This is a statutory courtesy notice that your 7-day free trial for <strong>${params.restaurantName}</strong> ends tomorrow.</p>
        <div style="background-color: #F5F5F4; padding: 16px; border-radius: 8px; margin: 20px 0; font-size: 14px;">
          <p style="margin: 4px 0;"><strong>Scheduled Charge Date:</strong> ${params.chargeDate}</p>
          <p style="margin: 4px 0;"><strong>Amount to be Debited:</strong> ₹${params.amountInr} (Statutory 18% GST inclusive)</p>
          <p style="margin: 4px 0;"><strong>Payment Method:</strong> Authorized Razorpay Autopay (UPI / Card)</p>
        </div>
        <p>No action is needed if you want your restaurant station, POS, and customer QR ordering to remain uninterrupted.</p>
        <p>If you wish to cancel before the charge occurs, you can cancel immediately with 1 click in your dashboard:</p>
        <div style="margin: 28px 0;">
          <a href="${subUrl}" style="background-color: #B8402A; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Manage Subscription
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendSubscriptionCancelledEmail(params: {
  to: string;
  restaurantName: string;
  slug: string;
  accessUntil: string;
}): Promise<EmailResult> {
  const subUrl = `${APP_CONFIG.baseUrl}/${params.slug}/dashboard/subscription`;
  return sendEmail({
    to: params.to,
    subject: `Auto-Renewal Cancelled — ${params.restaurantName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1C1917; padding: 20px;">
        <h2 style="color: #6F655C; margin-bottom: 8px;">Auto-Renewal Cancelled</h2>
        <p>Your subscription auto-renewal for <strong>${params.restaurantName}</strong> has been cancelled.</p>
        <p>No further charges will be made. Your restaurant station, POS, and QR menus will remain fully operational until <strong>${params.accessUntil}</strong>.</p>
        <p>You can resume auto-renewal anytime before this date if you change your mind:</p>
        <div style="margin: 28px 0;">
          <a href="${subUrl}" style="background-color: #1F1A17; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Resume Subscription
          </a>
        </div>
      </div>
    `,
  });
}
