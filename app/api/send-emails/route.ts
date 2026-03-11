import { Resend } from 'resend';

const FROM_EMAIL = process.env.FROM_EMAIL;

export async function POST(request: Request) {
  try {
    if (!FROM_EMAIL) {
      return Response.json(
        { success: false, message: 'FROM_EMAIL environment variable is not set' },
        { status: 500 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { emails, subject, body, isHtml } = await request.json();

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return Response.json(
        { success: false, message: 'No emails provided' },
        { status: 400 }
      );
    }

    if (!subject || !body) {
      return Response.json(
        { success: false, message: 'Subject and body are required' },
        { status: 400 }
      );
    }

    let sentCount = 0;
    let failedCount = 0;
    const sentEmails: string[] = [];
    const failedEmails: { email: string; reason: string }[] = [];

    // Send emails in batches to avoid rate limiting
    for (const email of emails) {
      try {
        const emailConfig: any = {
          from: FROM_EMAIL,
          to: email,
          subject: subject,
        };

        if (isHtml) {
          emailConfig.html = body;
        } else {
          emailConfig.text = body;
        }

        const result = await resend.emails.send(emailConfig);

        if (result.error) {
          failedCount++;
          failedEmails.push({
            email,
            reason: result.error.message,
          });
        } else {
          sentCount++;
          sentEmails.push(email);
        }
      } catch (error) {
        failedCount++;
        failedEmails.push({
          email,
          reason: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      // Add delay to respect Resend rate limit (2 requests/sec = 500ms minimum)
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    return Response.json(
      {
        success: sentCount > 0,
        message:
          sentCount > 0
            ? `Successfully sent ${sentCount} email(s)${
                failedCount > 0 ? ` (${failedCount} failed)` : ''
              }`
            : 'Failed to send emails',
        sentCount,
        failedCount,
        sentEmails,
        failedEmails,
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}
