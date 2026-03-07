import nodemailer from "nodemailer";
import config from "../../config";

const emailSender = async (
    email: string,
    subject: string,
    text: string,
    html: string
) => {
    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
            user: config.emailSender.email,
            pass: config.emailSender.app_password,
        },
    });

    const info = await transporter.sendMail({
        from: '"ScholaraSync" <mdsakibalhasanprogrammer1@gmail.com>',
        to: email,
        subject: subject,
        text: text,
        html: html,
    });

    console.log("Message sent: %s", info.messageId);
};

export default emailSender;
