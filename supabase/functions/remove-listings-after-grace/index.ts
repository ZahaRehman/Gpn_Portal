// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[REMOVE-LISTINGS-AFTER-GRACE] ${new Date().toISOString()} ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
};

function setListingActiveInFormattedContent(formattedContent: string, isActive: boolean) {
  // UI badge reads `active="true|false"` from the XML root <listing ...> attribute.
  const target = isActive ? "true" : "false";
  let updated = formattedContent;

  const original = updated;

  // Replace active="..."
  updated = updated.replace(
    /(<listing\b[^>]*\bactive\s*=\s*")([^"]*)(")/i,
    `$1${target}$3`,
  );
  // Replace active='...'
  updated = updated.replace(
    /(<listing\b[^>]*\bactive\s*=\s*')([^']*)(')/i,
    `$1${target}$3`,
  );

  // If no active attribute was present, inject it into the opening <listing ...> tag.
  if (updated === original) {
    updated = updated.replace(
      /<listing\b(?![^>]*\bactive\s*=)/i,
      `<listing active="${target}"`,
    );
  }

  return updated;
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
    logStep("Starting grace period enforcement");

    // Find subscriptions with expired grace periods
    const { data: expiredSubs, error: subErr } = await supabase
      .from("subscriptions")
      .select("agency_id")
      .eq("grace_period_active", true)
      .lt("grace_period_ends_at", new Date().toISOString());

    if (subErr) throw subErr;

    if (!expiredSubs || expiredSubs.length === 0) {
      logStep("No expired grace periods found");
      return new Response(JSON.stringify({ message: "No expired grace periods", processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Found expired grace periods", { count: expiredSubs.length });

    const results: any[] = [];

    for (const sub of expiredSubs) {
      const agencyId = sub.agency_id;
      if (!agencyId) continue;

      try {
        logStep("Suspending agency", { agencyId });

        // Deactivate all listings and update XML so formatted_content reflects inactive state.
        const { data: activeListings, error: listingsErr } = await supabase
          .from("listings")
          .select("id, formatted_content")
          .eq("agency_id", agencyId)
          .eq("is_active", true);

        if (listingsErr) throw listingsErr;

        const deactivatedCount = activeListings?.length ?? 0;

        for (const listing of activeListings ?? []) {
          const currentXml = listing.formatted_content;
          const updatedXml =
            currentXml && typeof currentXml === "string"
              ? setListingActiveInFormattedContent(currentXml, false)
              : currentXml;

          await supabase
            .from("listings")
            .update({
              is_active: false,
              formatted_content: updatedXml,
            })
            .eq("id", listing.id);
        }

        // Update agency billing status
        await supabase
          .from("agency_users")
          .update({ billing_status: "suspended" })
          .eq("id", agencyId);

        // Clear grace period on subscription
        await supabase
          .from("subscriptions")
          .update({ grace_period_active: false })
          .eq("agency_id", agencyId);

        // Audit log
        await supabase.from("billing_audit_log").insert({
          agency_id: agencyId,
          action_type: "suspend",
          new_value: {
            listings_deactivated: deactivatedCount ?? 0,
            reason: "grace_period_expired",
          },
          notes: `Agency suspended. ${deactivatedCount ?? 0} listings deactivated due to expired grace period.`,
        });

        logStep("Agency suspended", { agencyId, deactivatedCount });

        // Send suspension notification
        if (RESEND_API_KEY) {
          const { data: agency } = await supabase
            .from("agency_users")
            .select("email, name, contact_email")
            .eq("id", agencyId)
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
                  from: "GPN Portal <noreply@updates.realestate.com.au>",
                  to: [recipientEmail],
                  subject: "Account Suspended — Listings Deactivated",
                  html: `
                    <h2>Account Suspended</h2>
                    <p>Hi ${agency.name},</p>
                    <p>Your grace period has expired and we were unable to collect payment.</p>
                    <p><strong>${deactivatedCount ?? 0} listings</strong> have been temporarily deactivated.</p>
                    <p>To reactivate your listings, please log in to the GPN Portal and update your payment method.</p>
                    <p>Thank you,<br>GPN Portal Team</p>
                  `,
                }),
              });
              logStep("Suspension notification sent", { to: recipientEmail });
            } catch (emailErr) {
              logStep("Failed to send suspension email", { error: String(emailErr) });
            }
          }
        }

        results.push({ agency_id: agencyId, status: "suspended", listings_deactivated: deactivatedCount ?? 0 });
      } catch (agencyError: any) {
        const msg = agencyError instanceof Error ? agencyError.message : String(agencyError);
        logStep("Error suspending agency", { agencyId, error: msg });
        results.push({ agency_id: agencyId, status: "error", error: msg });
      }
    }

    const summary = { processed: results.length, results };
    logStep("Grace period enforcement complete", summary);

    return new Response(JSON.stringify(summary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    const msg = e instanceof Error ? e.message : String(e);
    logStep("Fatal error", { error: msg });
    console.error("remove-listings-after-grace error:", e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
