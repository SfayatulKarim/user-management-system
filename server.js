require("dotenv").config();

const express = require("express");
const db = require("./db");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const app = express();

// SMTP Configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Check SMTP Connection
transporter.verify(function(error, success) {
    if (error) {
        console.log("SMTP Connection Error:", error);
    } else {
        console.log("SMTP Server is ready");
    }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Main Route
app.get("/", function(req, res) {
    res.send("Task #5 Server is Running!");
});

// 1. User Registration
app.post("/register", function(req, res) {

    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    if (!name || !email || !password) {
        return res.send("All fields are required");
    }

    const token = crypto.randomBytes(32).toString("hex");

    bcrypt.hash(password, 10, function(err, hash) {

        if (err) {
            return res.send("Password error");
        }

        db.query(
            "INSERT INTO users (name, email, password, verification_token) VALUES (?, ?, ?, ?)",
            [name, email, hash, token],
            function(err, result) {

                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.send("Email already exists");
                    }

                    return res.send("Registration failed");
                }

                const link = process.env.APP_URL + "/verify/" + token;

                const mailOptions = {
                    from: process.env.SMTP_FROM,
                    to: email,
                    subject: "Confirm Your Account",
                    html: `
                        <h2>Welcome ${name}!</h2>
                        <p>Please confirm your email address.</p>
                        <a href="${link}">Confirm My Account</a>
                    `
                };

                transporter.sendMail(mailOptions, function(err, info) {

                    if (err) {
                        console.error("EMAIL SEND FAILED:", err.message);
                        return res.send("Email Error: " + err.message);
                    }

                    console.log("Email sent successfully:", info.messageId);

                    res.send("Registration successful! Please check your email.");

                });

            }
        );

    });

});

// 2. Email Verification
app.get("/verify/:token", function(req, res) {

    const token = req.params.token;

    db.query(
        "UPDATE users SET status = 'active', verification_token = NULL WHERE verification_token = ?",
        [token],
        function(err, result) {

            if (err) {
                return res.send("Verification failed");
            }

            if (result.affectedRows === 0) {
                return res.send("Invalid or expired verification link");
            }

            res.send("Email verified successfully! You can now login.");

        }
    );

});


app.post("/login", function(req, res) {

    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
        return res.send("Email and password required");
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        function(err, result) {

            if (err) {
                return res.send("Database error");
            }

            if (result.length === 0) {
                return res.send("User not found");
            }

            const user = result[0];

            if (user.status === "blocked") {
                return res.send("Your account is blocked");
            }

            if (user.status !== "active") {
                return res.send("Please verify your email first");
            }

            bcrypt.compare(password, user.password, function(err, match) {

                if (err) {
                    return res.send("Login error");
                }

                if (!match) {
                    return res.send("Wrong password");
                }

                res.json({
                    message: "Login successful",
                    userId: user.id,
                    email: user.email
                });

            });

        }
    );

});

// 4. Block User
app.post("/block-user", function(req, res) {

    const email = req.body.email;

    db.query(
        "UPDATE users SET status = 'blocked' WHERE email = ?",
        [email],
        function(err, result) {

            if (err) {
                return res.send("Database error");
            }

            if (result.affectedRows === 0) {
                return res.send("User not found");
            }

            res.send("User blocked successfully");

        }
    );

});

// 5. Unblock User
app.post("/unblock-user", function(req, res) {

    const email = req.body.email;

    db.query(
        "UPDATE users SET status = 'active' WHERE email = ?",
        [email],
        function(err, result) {

            if (err) {
                return res.send("Database error");
            }

            if (result.affectedRows === 0) {
                return res.send("User not found");
            }

            res.send("User unblocked successfully");

        }
    );

});

// 6. Delete User
app.post("/delete-user", function(req, res) {

    const email = req.body.email;

    db.query(
        "DELETE FROM users WHERE email = ?",
        [email],
        function(err, result) {

            if (err) {
                return res.send("Database error");
            }

            if (result.affectedRows === 0) {
                return res.send("User not found");
            }

            res.send("User deleted successfully");

        }
    );

});

// 7. Show All Users
app.get("/users", function(req, res) {

    db.query(
        "SELECT id, name, email, last_login, status, created_at FROM users ORDER BY id DESC",
        function(err, result) {

            if (err) {
                return res.send("Database error");
            }

            res.json(result);

        }
    );

});

// Start Server
const PORT = process.env.PORT || 3000;

app.post("/block-selected-users", function(req, res) {

    const emails = req.body.emails;

    if (!emails || emails.length === 0) {
        return res.send("Please select users first.");
    }

    const placeholders = emails.map(() => "?").join(",");

    const sql = `UPDATE users SET status = 'blocked' WHERE email IN (${placeholders})`;

    db.query(sql, emails, function(err, result) {

        if (err) {
            return res.send("Failed to block selected users.");
        }

        res.send("Selected users blocked successfully!");
    });

});

app.post("/unblock-selected-users", function(req, res) {

    const emails = req.body.emails;

    if (!emails || emails.length === 0) {
        return res.send("Please select users first.");
    }

    const placeholders = emails.map(() => "?").join(",");

    const sql = `UPDATE users SET status = 'active' WHERE email IN (${placeholders})`;

    db.query(sql, emails, function(err, result) {

        if (err) {
            return res.send("Failed to unblock selected users.");
        }

        res.send("Selected users unblocked successfully!");
    });

});



app.listen(PORT, function() {
    console.log(`Server running on port ${PORT}`);
});
