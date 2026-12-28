
const express = require("express");
const db = require("./db");
const bcrypt = require("bcryptjs");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Main route
app.get("/", (req, res) => {
    res.send("Task #5 Server is Running!");
});

app.post("/register", function(req, res) {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    if (!name || !email || !password) {
        return res.send("All fields are required");
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        function(err, result) {
            if (err) {
                return res.send("Database error");
            }

            if (result.length > 0) {
                return res.send("Email already exists");
            }

            bcrypt.hash(password, 10, function(err, hash) {
                if (err) {
                    return res.send("Password error");
                }

                db.query(
                    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                    [name, email, hash],
                    function(err, result) {
                        if (err) {
                            return res.send("Registration failed");
                        }

                        res.send("Registration successful");
                    }
                );
            });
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
            if (result[0].status === "blocked") {
    return res.send("Your account is blocked");
}

            bcrypt.compare(password, result[0].password, function(err, match) {
                if (err) {
                    return res.send("Login error");
                }

                if (!match) {
                    return res.send("Wrong password");
                }

                res.send("Login successful");
            });
        }
    );
});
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
// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
