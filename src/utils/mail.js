import Mailgen from "mailgen"
import nodemailer from "nodemailer"

const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product:{
            name: "TaskManager",
            link: "https://taskmanage.com"
        }
    })
    const emailTextual = mailGenerator.generatePlaintext(options.mailGenContent)
    const emailHTML = mailGenerator.generate(options.mailGenContent)

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: Number(process.env.MAILTRAP_SMTP_PORT),
        auth:{
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
        }
    })

    const mail = {
        from: "mail.taskmanager@example.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHTML
    }

    try{
        await transporter.sendMail(mail)
    }catch(error){
        console.error("Email service failed silently... make sure mailtrap credential are in .env")
        console.error("Error: ", error)
    }
}

const emailVerificationMailGenContent = (username, verificationURL) => {
    return{
        body: {
            name: username,
            intro: "Welcome to our App! We are excited to have you onboard.",
            action: {
                instructions: "To verify your email please click on the following button",
                button: {
                    color: "#22BC66",
                    text: "Verify your email",
                    link: verificationURL
                }
            },
            outro: "Need help, or have questions? Just reply to this email, we'd love to help!"

        }
    }
}

const forgotPasswordMailGenContent = (username, passwordResetURL) => {
    return{
        body: {
            name: username,
            intro: "We got a request to reset your password for account",
            action: {
                instructions: "To reset your password please click on the following button",
                button: {
                    color: "#bc2222",
                    text: "Reset Password",
                    link: passwordResetURL
                }
            },
            outro: "Need help, or have questions? Just reply to this email, we'd love to help!"

        }
    }
}

export 
{
    emailVerificationMailGenContent,
    forgotPasswordMailGenContent,
    sendEmail
}