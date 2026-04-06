// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// Helper logging function for enhanced debugging
const logStep = (step, details) => {
  const timestamp = new Date().toISOString();
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[STRIPE-WEBHOOK] ${timestamp} ${step}${detailsStr}`);
};
const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY_TEST");
const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET_TEST");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};
serve(async (req) => {
  logStep("Webhook received", {
    method: req.method,
    url: req.url,
  });
  if (req.method === "OPTIONS") {
    logStep("Handling CORS preflight request");
    return new Response("ok", {
      headers: CORS,
    });
  }
  const sig = req.headers.get("stripe-signature") ?? "";
  logStep("Processing webhook", {
    hasSignature: !!sig,
  });
  const raw = await req.text();
  logStep("Request body received", {
    bodyLength: raw.length,
  });
  let event;
  try {
    logStep("Verifying webhook signature");
    event = await stripe.webhooks.constructEventAsync(raw, sig, STRIPE_WEBHOOK_SECRET);
    logStep("Webhook signature verified successfully", {
      eventType: event.type,
      eventId: event.id,
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logStep("Webhook signature verification failed", {
      error: errorMessage,
    });
    return new Response(`Webhook signature error: ${errorMessage}`, {
      status: 400,
      headers: CORS,
    });
  }
  try {
    logStep("Processing event", {
      eventType: event.type,
      eventId: event.id,
    });
    switch (event.type) {
      case "checkout.session.completed": {
        logStep("Processing checkout.session.completed event");
        const session = event.data.object;
        let customerId = session.customer;
        const piId = session.payment_intent;
        let agencyId = session.metadata?.agency_id;
        let tier = session.metadata?.tier;
        let paymentMethodId = null;
        logStep("Extracted session data", {
          customerId,
          piId,
          agencyId,
          tier,
          sessionId: session.id,
          amountTotal: session.amount_total,
        });
        if (piId) {
          logStep("Retrieving payment intent", {
            piId,
          });
          const pi = await stripe.paymentIntents.retrieve(piId);
          if (!customerId) {
            const piCustomer = pi.customer;
            customerId = typeof piCustomer === "string" ? piCustomer : (piCustomer?.id ?? null);
          }
          paymentMethodId = typeof pi.payment_method === "string" ? pi.payment_method : (pi.payment_method?.id ?? null);
          if (!agencyId) agencyId = pi.metadata?.agency_id ?? undefined;
          if (!tier) tier = pi.metadata?.tier ?? undefined;
          logStep("Payment intent retrieved", {
            paymentMethodId,
            agencyIdFromPI: agencyId,
            tierFromPI: tier,
            paymentIntentStatus: pi.status,
          });
        } else {
          logStep("No payment intent ID found in session");
        }
        if (!agencyId || !customerId) {
          logStep("Missing required data, skipping", {
            agencyId,
            customerId,
          });
          break;
        }
        const subscriptionData = {
          agency_id: agencyId,
          stripe_customer_id: customerId,
          default_payment_method_id: paymentMethodId,
          setup_payment_intent_id: piId,
          setup_fee_amount_cents: session.amount_total ?? null,
          setup_paid_at: session.created ? new Date(session.created * 1000).toISOString() : new Date().toISOString(),
          selected_tier: tier ?? 'starter', // Default to 'starter' if not in metadata
          setup_paid: true, // Mark setup as paid
          updated_at: new Date().toISOString(),
        };
        logStep("Upserting subscription data", subscriptionData);
        const { data: upsertResult, error: upsertError } = await supabase
          .from("subscriptions")
          .upsert(subscriptionData, {
            onConflict: "agency_id",
          });
        if (upsertError) {
          logStep("Subscription upsert failed", {
            error: upsertError,
          });
          throw upsertError;
        } else {
          logStep("Subscription upserted successfully", {
            result: upsertResult,
          });
        }

        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        logStep(`Processing ${event.type} event`);
        const sub = event.data.object;
        const priceId = sub.items.data[0]?.price?.id ?? null;
        const custId = sub.customer;
        logStep("Extracted subscription data", {
          subscriptionId: sub.id,
          customerId: custId,
          priceId,
          status: sub.status,
          currentPeriodStart: sub.current_period_start,
          currentPeriodEnd: sub.current_period_end,
        });
        logStep("Looking up agency by customer ID", {
          custId,
        });
        const { data: row, error: selectError } = await supabase
          .from("subscriptions")
          .select("agency_id")
          .eq("stripe_customer_id", custId)
          .maybeSingle();
        if (selectError) {
          logStep("Error looking up agency", {
            error: selectError,
          });
          throw selectError;
        }
        if (row?.agency_id) {
          logStep("Found agency, updating subscription", {
            agencyId: row.agency_id,
          });
          const updateData = {
            stripe_subscription_id: sub.id,
            price_id: priceId,
            status: sub.status,
            current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
            cancel_at_period_end: sub.cancel_at_period_end ?? false,
            updated_at: new Date().toISOString(),
          };
          logStep("Updating subscription with data", updateData);
          const { data: updateResult, error: updateError } = await supabase
            .from("subscriptions")
            .update(updateData)
            .eq("agency_id", row.agency_id);
          if (updateError) {
            logStep("Subscription update failed", {
              error: updateError,
            });
            throw updateError;
          } else {
            logStep("Subscription updated successfully", {
              result: updateResult,
            });
          }
        } else {
          logStep("No agency found for customer", {
            custId,
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        logStep("Processing customer.subscription.deleted event");
        const sub = event.data.object;
        const custId = sub.customer;
        logStep("Extracted deletion data", {
          subscriptionId: sub.id,
          customerId: custId,
        });
        logStep("Looking up agency for subscription deletion", {
          custId,
        });
        const { data: row, error: selectError } = await supabase
          .from("subscriptions")
          .select("agency_id")
          .eq("stripe_customer_id", custId)
          .maybeSingle();
        if (selectError) {
          logStep("Error looking up agency for deletion", {
            error: selectError,
          });
          throw selectError;
        }
        if (row?.agency_id) {
          logStep("Found agency, marking subscription as canceled", {
            agencyId: row.agency_id,
          });
          const updateData = {
            status: "canceled",
            ended_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          logStep("Updating subscription to canceled status", updateData);
          const { data: updateResult, error: updateError } = await supabase
            .from("subscriptions")
            .update(updateData)
            .eq("agency_id", row.agency_id);
          if (updateError) {
            logStep("Subscription cancellation update failed", {
              error: updateError,
            });
            throw updateError;
          } else {
            logStep("Subscription marked as canceled successfully", {
              result: updateResult,
            });
          }
        } else {
          logStep("No agency found for subscription deletion", {
            custId,
          });
        }
        break;
      }
      case "invoice.paid": {
        logStep("Processing invoice.paid event");
        const invoice = event.data.object;
        const billingCycleId = invoice.metadata?.billing_cycle_id;
        const agencyId = invoice.metadata?.agency_id;

        if (billingCycleId) {
          logStep("Updating billing cycle to paid", { billingCycleId });

          await supabase
            .from("monthly_billing_cycles")
            .update({ status: "paid", updated_at: new Date().toISOString() })
            .eq("id", billingCycleId);

          await supabase.from("billing_audit_log").insert({
            agency_id: agencyId,
            billing_cycle_id: billingCycleId,
            action_type: "payment",
            new_value: {
              invoice_id: invoice.id,
              amount_paid: invoice.amount_paid,
              status: "paid",
            },
            notes: `Invoice ${invoice.id} paid successfully`,
          });

          if (agencyId) {
            // Check current billing status to determine restoration behavior
            const { data: agencyData } = await supabase
              .from("agency_users")
              .select("billing_status")
              .eq("id", agencyId)
              .single();

            const wasSuspended = agencyData?.billing_status === "suspended";

            // Clear grace period flags
            await supabase
              .from("subscriptions")
              .update({
                grace_period_active: false,
                grace_period_ends_at: null,
                monthly_subscription_active: true,
                updated_at: new Date().toISOString(),
              })
              .eq("agency_id", agencyId);

            // Restore billing status to active
            await supabase
              .from("agency_users")
              .update({ billing_status: "active" })
              .eq("id", agencyId);

            // Audit log with restoration context
            await supabase.from("billing_audit_log").insert({
              agency_id: agencyId,
              billing_cycle_id: billingCycleId,
              action_type: wasSuspended ? "restore_from_suspension" : "grace_cleared",
              new_value: {
                was_suspended: wasSuspended,
                listings_auto_restored: false, // Listings are NEVER auto-restored
              },
              notes: wasSuspended
                ? "Payment received after suspension. Account reactivated but listings must be re-uploaded manually."
                : "Payment received during grace period. Grace period cleared.",
            });

            // Send restoration confirmation email
            const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
            if (RESEND_API_KEY) {
              const { data: agency } = await supabase
                .from("agency_users")
                .select("email, name, contact_email")
                .eq("id", agencyId)
                .single();

              if (agency) {
                const recipientEmail = agency.contact_email || agency.email;
                const emailSubject = wasSuspended
                  ? "Account Reactivated — Re-upload Required"
                  : "Payment Received — Grace Period Cleared";
                const emailHtml = wasSuspended
                  ? `
                    <h2>Account Reactivated</h2>
                    <p>Hi ${agency.name},</p>
                    <p>We have received your payment of <strong>$${(invoice.amount_paid / 100).toFixed(2)}</strong>. Your account has been reactivated.</p>
                    <p style="background: #fef3c7; padding: 12px; border-radius: 4px; border-left: 4px solid #f59e0b;">
                      <strong>Important:</strong> Your listings were removed during the suspension period. You will need to <strong>re-upload all your listings</strong> to have them published again.
                    </p>
                    <p>Please log in to the <a href="https://gpn-portal-dev.lovable.app">GPN Portal</a> to upload your listings.</p>
                    <p>Thank you,<br>GPN Portal Team</p>
                  `
                  : `
                    <h2>Payment Received</h2>
                    <p>Hi ${agency.name},</p>
                    <p>We have successfully processed your payment of <strong>$${(invoice.amount_paid / 100).toFixed(2)}</strong>.</p>
                    <p>Your grace period has been cleared and your account is in good standing. No further action is needed.</p>
                    <p>Thank you,<br>GPN Portal Team</p>
                  `;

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
                      subject: emailSubject,
                      html: emailHtml,
                    }),
                  });
                  logStep("Restoration email sent", { to: recipientEmail, wasSuspended });
                } catch (emailErr) {
                  logStep("Failed to send restoration email", { error: String(emailErr) });
                }
              }
            }

            logStep("Payment processed", { billingCycleId, wasSuspended, listingsAutoRestored: false });
          }

          logStep("Billing cycle marked as paid", { billingCycleId });
        } else {
          logStep("No billing_cycle_id in invoice metadata, skipping");
        }
        break;
      }
      case "invoice.payment_failed": {
        logStep("Processing invoice.payment_failed event");
        const invoice = event.data.object;
        const billingCycleId = invoice.metadata?.billing_cycle_id;
        const agencyId = invoice.metadata?.agency_id;

        if (billingCycleId && agencyId) {
          logStep("Triggering payment failure handling", { billingCycleId, agencyId });

          // Call handle-payment-failure function
          const handleFailureUrl = `${SUPABASE_URL}/functions/v1/handle-payment-failure`;
          try {
            await fetch(handleFailureUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
              },
              body: JSON.stringify({ billing_cycle_id: billingCycleId }),
            });
            logStep("Payment failure handler invoked", { billingCycleId });
          } catch (fetchErr) {
            logStep("Failed to invoke payment failure handler", { error: String(fetchErr) });
          }
        } else {
          logStep("No billing_cycle_id/agency_id in invoice metadata, skipping");
        }
        break;
      }
      default:
        logStep("Unhandled event type", {
          eventType: event.type,
        });
        break;
    }
    logStep("Webhook processing completed successfully", {
      eventType: event.type,
      eventId: event.id,
    });
    return new Response("ok", {
      headers: CORS,
    });
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    logStep("Webhook processing failed", {
      error: errorMessage,
      eventType: event?.type,
      eventId: event?.id,
      stack: e instanceof Error ? e.stack : undefined,
    });
    console.error("stripe-webhook error:", e);
    return new Response(`error: ${errorMessage}`, {
      status: 500,
      headers: CORS,
    });
  }
});
