// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[SEND-GRACE-REMINDERS] ${new Date().toISOString()} ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
};

/**
 * Reminder schedule (days since grace period started):
 * Day 0  - Initial failure email (handled by handle-payment-failure)
 * Day 7  - First reminder
 * Day 11 - 3 days left warning
 * Day 13 - Final warning (1 day left)
 * Day 14 - Suspension (handled by remove-listings-after-grace)
 */
const REMINDER_SCHEDULE = [
  { day: 7, subject: "Payment Reminder — 7 Days Remaining", daysLeft: 7, urgency: "reminder" },
  { day: 11, subject: "Urgent: Payment Due — 3 Days Left", daysLeft: 3, urgency: "warning" },
  { day: 13, subject: "Final Warning: Payment Due Tomorrow", daysLeft: 1, urgency: "final" },
];

const GRACE_PERIOD_DAYS = 14;

function buildReminderEmail(agencyName: string, totalAmount: number, daysLeft: number, urgency: string, graceEndDate: string): string {
  const urgencyColor = urgency === "final" ? "#dc2626" : urgency === "warning" ? "#f59e0b" : "#3b82f6";
  const urgencyLabel = urgency === "final" ? "FINAL WARNING" : urgency === "warning" ? "URGENT" : "REMINDER";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: ${urgencyColor}; color: white; padding: 12px 20px; border-radius: 6px 6px 0 0; text-align: center;">
        <strong>${urgencyLabel}</strong>
      </div>
      <div style="padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 6px 6px;">
        <h2 style="margin-top: 0;">Payment Required</h2>
        <p>Hi ${agencyName},</p>
        <p>This is a reminder that your monthly billing payment of <strong>$${totalAmount.toFixed(2)}</strong> remains unpaid.</p>
        <p style="background: #fef3c7; padding: 12px; border-radius: 4px; border-left: 4px solid ${urgencyColor};">
          You have <strong>${daysLeft} day${daysLeft === 1 ? "" : "s"}</strong> remaining until your grace period ends on <strong>${graceEndDate}</strong>.
        </p>
        ${urgency === "final" ? `
          <p style="color: #dc2626; font-weight: bold;">
            ⚠️ If payment is not received by tomorrow, ALL your active listings will be removed and your account will be suspended.
          </p>
        ` : `
          <p>If payment is not received by <strong>${graceEndDate}</strong>, your listings will be temporarily deactivated.</p>
        `}
        <p>Please log in to the <a href="https://gpn-portal-dev.lovable.app">GPN Portal</a> to update your payment details.</p>
        <p>Thank you,<br>GPN Portal Team</p>
      </div>
    </div>
  `;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    logStep("Starting grace period reminder check");

    if (!RESEND_API_KEY) {
      logStep("RESEND_API_KEY not configured, skipping reminders");
      return new Response(JSON.stringify({ message: "RESEND_API_KEY not configured", sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find all agencies currently in grace period
    const { data: graceSubs, error: subErr } = await supabase
      .from("subscriptions")
      .select("agency_id, grace_period_ends_at")
      .eq("grace_period_active", true)
      .not("grace_period_ends_at", "is", null);

    if (subErr) throw subErr;

    if (!graceSubs || graceSubs.length === 0) {
      logStep("No agencies in grace period");
      return new Response(JSON.stringify({ message: "No agencies in grace period", sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Found agencies in grace period", { count: graceSubs.length });

    const now = new Date();
    let totalSent = 0;
    const results: any[] = [];

    for (const sub of graceSubs) {
      if (!sub.agency_id || !sub.grace_period_ends_at) continue;

      const graceEnd = new Date(sub.grace_period_ends_at);
      // Calculate how many days have passed since grace started (grace start = grace end - 14 days)
      const graceStart = new Date(graceEnd);
      graceStart.setDate(graceStart.getDate() - GRACE_PERIOD_DAYS);
      const daysSinceStart = Math.floor((now.getTime() - graceStart.getTime()) / (1000 * 60 * 60 * 24));

      logStep("Checking agency grace status", {
        agencyId: sub.agency_id,
        daysSinceStart,
        graceEnd: graceEnd.toISOString(),
      });

      // Find which reminder (if any) should be sent today
      const reminder = REMINDER_SCHEDULE.find(r => r.day === daysSinceStart);
      if (!reminder) {
        results.push({ agency_id: sub.agency_id, status: "no_reminder_due", daysSinceStart });
        continue;
      }

      // Check if we already sent this reminder (check audit log)
      const reminderKey = `grace_reminder_day_${reminder.day}`;
      const { data: existingLog } = await supabase
        .from("billing_audit_log")
        .select("id")
        .eq("agency_id", sub.agency_id)
        .eq("action_type", reminderKey)
        .gte("created_at", graceStart.toISOString())
        .maybeSingle();

      if (existingLog) {
        logStep("Reminder already sent", { agencyId: sub.agency_id, reminderKey });
        results.push({ agency_id: sub.agency_id, status: "already_sent", reminderKey });
        continue;
      }

      // Get agency details and outstanding amount
      const { data: agency } = await supabase
        .from("agency_users")
        .select("email, name, contact_email")
        .eq("id", sub.agency_id)
        .single();

      const { data: failedCycle } = await supabase
        .from("monthly_billing_cycles")
        .select("total_amount")
        .eq("agency_id", sub.agency_id)
        .eq("status", "failed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!agency) {
        logStep("Agency not found", { agencyId: sub.agency_id });
        results.push({ agency_id: sub.agency_id, status: "agency_not_found" });
        continue;
      }

      const recipientEmail = agency.contact_email || agency.email;
      const totalAmount = Number(failedCycle?.total_amount ?? 0);
      const graceEndFormatted = graceEnd.toLocaleDateString("en-AU", { year: "numeric", month: "long", day: "numeric" });

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "GPN Portal <no-reply@ayla-app.com>",
            to: [recipientEmail],
            subject: reminder.subject,
            html: buildReminderEmail(agency.name, totalAmount, reminder.daysLeft, reminder.urgency, graceEndFormatted),
          }),
        });

        if (!emailResponse.ok) {
          const errBody = await emailResponse.text();
          throw new Error(`Resend API error [${emailResponse.status}]: ${errBody}`);
        }

        logStep("Reminder sent", { agencyId: sub.agency_id, to: recipientEmail, reminderKey });

        // Log the sent reminder in audit log for idempotency
        await supabase.from("billing_audit_log").insert({
          agency_id: sub.agency_id,
          action_type: reminderKey,
          new_value: {
            reminder_day: reminder.day,
            days_left: reminder.daysLeft,
            urgency: reminder.urgency,
            sent_to: recipientEmail,
            total_amount: totalAmount,
          },
          notes: `Grace period reminder sent: ${reminder.subject}`,
        });

        totalSent++;
        results.push({ agency_id: sub.agency_id, status: "sent", reminderKey });
      } catch (emailErr) {
        logStep("Failed to send reminder", { agencyId: sub.agency_id, error: String(emailErr) });
        results.push({ agency_id: sub.agency_id, status: "email_failed", error: String(emailErr) });
      }
    }

    const summary = { sent: totalSent, total_agencies: graceSubs.length, results };
    logStep("Reminder check complete", summary);

    return new Response(JSON.stringify(summary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    logStep("Fatal error", { error: msg });
    console.error("send-grace-reminders error:", e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
