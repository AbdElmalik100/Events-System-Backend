import { sendEmail } from "../services/resend.js";
import fs from 'fs'
import path from 'path'
import OTP from "../models/otp.js";


export const sendOtp = async ({ email, type, codeLength = 6, expiresLength = 10 }) => {
    const code = Math.floor(+(1).toString().padEnd(codeLength, 0) + Math.random() * +(9).toString().padEnd(codeLength, 0)).toString();
    const expiresAt = new Date(Date.now() + expiresLength * 60 * 1000); // 10 min

    switch (type) {
        case 'verify_email':
            const verifyEmailTemplate = emailTemplate('verify-email-otp.html', code)
            await OTP.create({ email, code, type: 'verify_email', expiresAt });
            await sendEmail({
                to: email,
                subject: 'Verify Your Email for Events',
                html: verifyEmailTemplate
            })
            break;
        case 'sign-in':
            const loginOtpTemplate = emailTemplate('login-otp.html', code)
            await OTP.create({ email, code, type: 'sign-in', expiresAt });
            await sendEmail({
                to: email,
                subject: 'Your Login OTP for Events',
                html: loginOtpTemplate
            })
            break;
        default:
            const resetPasswordEmailTemplate = emailTemplate('reset-password.html', code)
            await OTP.create({ email, code, type: 'reset_password', expiresAt });
            await sendEmail({
                to: email,
                subject: 'Reset Your Events Password',
                html: resetPasswordEmailTemplate
            })
            break;
    }

    console.log(`OTP for ${type} sent to ${email}: ${code}`);
    return code;
}

const emailTemplate = (emailName, code) => {
    const year = new Date().getFullYear()
    const templatePath = path.resolve(`./templates/email templates/${emailName}`)
    let htmlTemplate = fs.readFileSync(templatePath, 'utf-8')
    htmlTemplate = htmlTemplate.replace(/{{OTP_CODE}}/g, code)
    htmlTemplate = htmlTemplate.replace(/{{YEAR}}/g, year)
    return htmlTemplate
}

export const otpChecker = async (data, OTP, res, type) => {
    const otp = await OTP.findOne({ email: data.email, type })
    if (!otp || otp.expiresAt < Date.now()) return res.status(400).json({ error: 'Invalid OTP verification code' })
}