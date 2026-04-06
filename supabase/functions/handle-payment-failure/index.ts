// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[HANDLE-PAYMENT-FAILURE] ${new Date().toISOString()} ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
};

const GRACE_PERIOD_DAYS = 14;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { billing_cycle_id } = await req.json();
    if (!billing_cycle_id) {
      return new Response(JSON.stringify({ error: "billing_cycle_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Processing payment failure", { billing_cycle_id });

    // Fetch cycle
    const { data: cycle, error: cycleErr } = await supabase
      .from("monthly_billing_cycles")
      .select("*")
      .eq("id", billing_cycle_id)
      .single();

    if (cycleErr || !cycle) {
      return new Response(JSON.stringify({ error: "Billing cycle not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const gracePeriodEnd = new Date();
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + GRACE_PERIOD_DAYS);
    const gracePeriodEndIso = gracePeriodEnd.toISOString();

    // Update billing cycle
    await supabase
      .from("monthly_billing_cycles")
      .update({
        status: "failed",
        grace_period_ends_at: gracePeriodEndIso,
      })
      .eq("id", billing_cycle_id);

    // Update subscription
    await supabase
      .from("subscriptions")
      .update({
        grace_period_active: true,
        grace_period_ends_at: gracePeriodEndIso,
      })
      .eq("agency_id", cycle.agency_id);

    // Update agency billing status
    await supabase
      .from("agency_users")
      .update({ billing_status: "grace_period" })
      .eq("id", cycle.agency_id);

    // Audit log
    await supabase.from("billing_audit_log").insert({
      agency_id: cycle.agency_id,
      billing_cycle_id,
      action_type: "grace_started",
      new_value: {
        grace_period_ends_at: gracePeriodEndIso,
        total_amount: cycle.total_amount,
      },
      notes: `Payment failed. Grace period started, ends ${gracePeriodEndIso}`,
    });

    logStep("Grace period activated", { agency_id: cycle.agency_id, ends: gracePeriodEndIso });

    // Send notification email
    if (RESEND_API_KEY) {
      const { data: agency } = await supabase
        .from("agency_users")
        .select("email, name, contact_email")
        .eq("id", cycle.agency_id)
        .single();

      if (agency) {
        const recipientEmail = agency.contact_email || agency.email;
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
              from: "GPN Portal <no-reply@ayla-app.com>",
              to: [recipientEmail],
              subject: "Payment Failed — Action Required",
              html: `
                <h2>Payment Failed</h2>
                <p>Hi ${agency.name},</p>
                <p>We were unable to process your monthly billing payment of <strong>$${Number(cycle.total_amount).toFixed(2)}</strong>.</p>
                <p>You have a <strong>${GRACE_PERIOD_DAYS}-day grace period</strong> until <strong>${gracePeriodEnd.toLocaleDateString()}</strong> to update your payment method.</p>
                <p>If payment is not received by then, your listings will be temporarily deactivated.</p>
                <p>Please log in to the GPN Portal to update your payment details.</p>
                <p>Thank you,<br>GPN Portal Team</p>
              `,
            }),
          });
          logStep("Failure notification sent", { to: recipientEmail });
        } catch (emailErr) {
          logStep("Failed to send notification email", { error: String(emailErr) });
        }
      }
    }

    return new Response(JSON.stringify({ success: true, grace_period_ends_at: gracePeriodEndIso }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    logStep("Error", { error: msg });
    console.error("handle-payment-failure error:", e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
