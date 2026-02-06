import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY)


export const sendEmail = async ({ from = "Acme <onboarding@resend.dev>", to, subject, html }) => {
    await resend.emails.send({
        from,
        to,
        subject,
        html,
    });
};

