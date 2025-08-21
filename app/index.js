import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import cors from "cors";

const app = express();
app.use(express.json());
dotenv.config();

// Allow origins
app.use(cors({
    origin: process.env.ALLOWED_ORIGIN,
    methods: ["GET", "POST"],
}));

// Nodemailer transporter using Gmail
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.USER_EMAIL,
        pass: process.env.APP_PASS,
    },
});

// API End Point
app.post("/api/contact", async (req, res) => {
    const { name, email, message } = req.body;

    // Email to Admin
    const toOwner = {
        from: process.env.USER_EMAIL,
        to: process.env.USER_EMAIL,
        subject: `New Contact Form Submission from ${name}`,
        html: `
            <html>
            <head>
                <style>
                body { font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px; }
                .card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0px 4px 6px rgba(0,0,0,0.1); }
                h2 { color: #4CAF50; }
                p { color: #333; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="card">
                <h2>New Contact Form Submission</h2>
                <p><b>Name:</b> ${name}</p>
                <p><b>Email:</b> ${email}</p>
                <p><b>Message:</b></p>
                <blockquote style="color:#555; font-style:italic; border-left:3px solid #ccc; margin:10px 0; padding-left:10px;">
                    ${message}
                </blockquote>
                </div>
            </body>
            </html>
            `,
    };

    // Email to Visitor
    const toVisitor = {
        from: process.env.USER_EMAIL,
        to: email,
        subject: "Thank you for contacting us!",
        html: `
            <html>
            <head>
                <style>
                body { font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px; }
                .card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0px 4px 6px rgba(0,0,0,0.1); }
                h2 { color: #2196F3; }
                p { color: #333; font-size: 14px; line-height: 1.5; }
                .signature { margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; color:#555; }
                .signature strong { font-size: 15px; }
                </style>
            </head>
            <body>
                <div class="card">
                <h2>Hello ${name},</h2>
                <p>Thank you for reaching out! We have received your message and will get back to you soon.</p>

                <div class="signature">
                    <strong>Diwas Bk</strong><br>
                    Full Stack Developer<br>
                    📞 +977-9865374676<br>
                    ✉️ diwasbk2k3@gmail.com
                </div>
                </div>
            </body>
            </html>
            `,
    };

    try {
        // Send emails (first to owner, then to visitor)
        await transporter.sendMail(toOwner);
        await transporter.sendMail(toVisitor);
        res.status(200).send({ message: "Email sent successfully", success: true });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: "Something went wrong.", success: false });
    }
});

// Start the server
app.listen(process.env.PORT, () => {
    console.log(`Server is running on the port ${process.env.PORT}`);
});
