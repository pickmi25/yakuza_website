import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface JobApplicationEmailRequest {
  applicantName: string;
  applicantEmail: string;
  jobTitle: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Job application confirmation email function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicantName, applicantEmail, jobTitle }: JobApplicationEmailRequest = await req.json();

    console.log(`Sending confirmation email to ${applicantEmail} for job: ${jobTitle}`);

    const emailResponse = await resend.emails.send({
      from: "Yakuza Careers <info@yakuzaev.com>",
      to: [applicantEmail],
      subject: `Application Received - ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <!-- Header -->
            <div style="background-color: #000000; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">YAKUZA</h1>
              <p style="color: #cccccc; margin: 5px 0 0; font-size: 12px; letter-spacing: 2px;">ELECTRIC VEHICLES</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px;">
              <h2 style="color: #333333; margin: 0 0 20px; font-size: 22px;">Application Submitted Successfully!</h2>
              
              <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                Dear ${applicantName},
              </p>
              
              <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                Thank you for your interest in joining the Yakuza team! We have received your application for the position of:
              </p>
              
              <div style="background-color: #f8f9fa; border-left: 4px solid #000000; padding: 15px 20px; margin: 25px 0;">
                <p style="color: #333333; font-size: 18px; font-weight: 600; margin: 0;">${jobTitle}</p>
              </div>
              
              <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                Our HR team will carefully review your application and qualifications. If your profile matches our requirements, we will contact you for the next steps in the selection process.
              </p>
              
              <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                We appreciate your patience during the review process. This typically takes 1-2 weeks.
              </p>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://yakuzaev.vercel.app/careers" 
                   style="display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 14px 35px; border-radius: 25px; font-size: 14px; font-weight: 600;">
                  View More Opportunities
                </a>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #f8f9fa; padding: 25px 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="color: #999999; font-size: 14px; margin: 0 0 10px;">
                Best regards,<br>
                <strong style="color: #333333;">Yakuza HR Team</strong>
              </p>
              <p style="color: #cccccc; font-size: 12px; margin: 15px 0 0;">
                © ${new Date().getFullYear()} Yakuza Electric Vehicles. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-job-application-confirmation function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
