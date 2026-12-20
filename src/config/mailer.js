import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
    connectionTimeout: 10000, // menyerah setelah 10 detik kalau server email tidak merespons
});

// Kirim welcome email. Fungsi ini TIDAK PERNAH melempar error:
// kalau gagal, cukup dicatat di terminal supaya register tetap berhasil.
export const sendWelcomeEmail = async (user) => {
    try {
        await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: user.email,
            subject: "Welcome to Assignment Reminder!",
            text: `Hi ${user.name}, your account has been created. Happy studying!`,
            html: `
                <h2>Hi ${user.name}!</h2>
                <p>Your <b>Assignment Reminder</b> account has been created successfully.</p>
                <p>You can now log in and start tracking your assignments.</p>
            `,
        });
        console.log(`Welcome email sent to ${user.email}`);
    } catch (error) {
        console.error(`Failed to send welcome email to ${user.email}:`, error.message);
    }
};