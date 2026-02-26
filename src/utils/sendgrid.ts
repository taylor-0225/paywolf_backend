import * as sgMail from "@sendgrid/mail";
import { SENDGRID_API_KEY, SITE_URL } from "../config";

const fromEmail = "no-reply@paywolf.io";

export async function sendResetEmail(email: string, token: string) {
  sgMail.setApiKey(SENDGRID_API_KEY);

  const msg = {
    to: email,
    from: fromEmail,
    subject: "Reset password requested",
    html: `We have received a request to reset your password.<br/>
Click on the button below within the next 90 minutes to reset your password. If you ignore this message, your password won’t be changed.</br></br>
 <a href="${SITE_URL}/reset-password?token=${token}">Reset password</a>`,
  };

  try {
    await sgMail.send(msg);
  } catch (e) {
    return false;
  }

  return true;
}

export async function sendTooManyReqEmail(email: string) {
  sgMail.setApiKey(SENDGRID_API_KEY);

  const msg = {
    to: email,
    from: fromEmail,
    subject: "Too many requested",
    html: `You recently had too many login request.<br/>
If you forgot password, please reset password by clicking the following button.</br></br>
 <a href="${SITE_URL}/forgot">Reset password</a>`,
  };

  try {
    await sgMail.send(msg);
  } catch (e) {
    return false;
  }

  return true;
}

export async function sendEmailToLead(from: string, fromName: string, email: string, subject: string, message: string) {
  sgMail.setApiKey(SENDGRID_API_KEY);

  const msg = {
    to: email,
    from: { email: fromEmail, name: fromName },
    replyTo: from,
    subject: subject,
    html: message,
  };

  try {
    await sgMail.send(msg);
  } catch (e) {
    console.log(e.response.body);
    return false;
  }

  return true;
}
