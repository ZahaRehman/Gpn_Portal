import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface UploadConfirmationRequest {
  fileName: string;
  uploadDate: string;
  sessionId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get the authorization header to identify the user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    // Create Supabase client with the user's token
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error("Error getting user:", userError);
      throw new Error("Could not authenticate user");
    }

    const userEmail = user.email;
    if (!userEmail) {
      throw new Error("User email not found");
    }

    // Get user's agency details for personalization
    const { data: agencyData, error: agencyError } = await supabase
      .from("agency_users")
      .select("name, contact_name")
      .eq("email", userEmail)
      .single();

    const contactName = agencyData?.contact_name || agencyData?.name || "User";

    const { fileName, uploadDate, sessionId }: UploadConfirmationRequest = await req.json();

    const formattedDate = new Date(uploadDate).toLocaleString("en-AU", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Australia/Sydney",
    });

    const appUrl = Deno.env.get("APP_URL") || "https://gpn-portal-staging.lovable.app";

    const logoUrl = "https://sahgcaxuhpcuxnnjkdjm.supabase.co/storage/v1/object/public/imagespublic/20251213-020859.jpg";
    
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Upload Confirmation</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f3f4f6;">
          <!-- Header with Logo -->
          <div style="background: #ffffff; padding: 24px 30px; text-align: center; border-bottom: 1px solid #e5e7eb;">
            <img src="${logoUrl}" alt="REA Group Global Property Network" style="height: 48px; width: auto;" />
          </div>
          
          <!-- Title Banner -->
          <div style="background: #E11D48; padding: 24px 30px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 600;">📤 File Upload Confirmed</h1>
          </div>
          
          <!-- Main Content -->
          <div style="background: #ffffff; padding: 32px 30px;">
            <p style="margin-top: 0; font-size: 16px; color: #1f2937;">Hi ${contactName},</p>
            
            <p style="color: #4b5563;">Your property listing file has been successfully uploaded and is now being processed.</p>
            
            <!-- Upload Details Card -->
            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <h3 style="margin-top: 0; margin-bottom: 16px; color: #E11D48; font-size: 16px; font-weight: 600;">Upload Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px; width: 120px;">File Name:</td>
                  <td style="padding: 10px 0; font-weight: 500; color: #1f2937; font-size: 14px;">${fileName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">Upload Time:</td>
                  <td style="padding: 10px 0; font-weight: 500; color: #1f2937; font-size: 14px;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">Status:</td>
                  <td style="padding: 10px 0;"><span style="background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: 500;">Pending Processing</span></td>
                </tr>
              </table>
            </div>
            
            <!-- What happens next -->
            <h3 style="color: #1f2937; font-size: 16px; font-weight: 600; margin-bottom: 12px;">What happens next?</h3>
            <ul style="padding-left: 20px; color: #4b5563; margin: 0;">
              <li style="margin-bottom: 12px;"><strong style="color: #1f2937;">Within 24 hours:</strong> You'll receive an email confirming your file has been validated and processed.</li>
              <li style="margin-bottom: 12px;"><strong style="color: #1f2937;">Within 72 hours:</strong> Your listings will be live on REA Group portals (<a href="https://realestate.com.au" style="color: #E11D48;">realestate.com.au</a>, <a href="https://realcommercial.com.au" style="color: #E11D48;">realcommercial.com.au</a>).</li>
              <li style="margin-bottom: 0;"><strong style="color: #1f2937;">If there are any issues</strong> with your file, our team will reach out to help resolve them.</li>
            </ul>
            
            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0 24px 0;">
              <a href="${appUrl}/upload" style="display: inline-block; background: #E11D48; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 500; font-size: 14px;">View Upload History</a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-bottom: 0;">If you have any questions, please contact our support team.</p>
          </div>
          
          <!-- Footer -->
          <div style="text-align: center; padding: 24px; background: #f9fafb; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px;">© ${new Date().getFullYear()} REA Group Global Property Network. All rights reserved.</p>
            <p style="margin: 0; color: #9ca3af; font-size: 12px;">This is an automated message. Please do not reply directly to this email.</p>
          </div>
        </body>
      </html>
    `;

    const emailResponse = await resend.emails.send({
      from: "GPN Portal <no-reply@ayla-app.com>",
      to: [userEmail],
      subject: `Upload Confirmed: ${fileName}`,
      html: emailHtml,
    });

    if (emailResponse.error) {
      console.error("Resend API error:", emailResponse.error);
      // Return success but indicate email wasn't sent - don't fail the whole request
      return new Response(JSON.stringify({ 
        success: false, 
        error: emailResponse.error.message,
        note: "To send to all users, verify a domain at resend.com/domains"
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Upload confirmation email sent successfully to:", userEmail);

    return new Response(JSON.stringify({ success: true, emailId: emailResponse.data?.id }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-upload-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
