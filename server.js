const http = require("http");
const fs = require("fs");
const db = require("./db");

const server = http.createServer((req, res) => {

    // ========= SERVE FILES =========

    if (req.url === "/" || req.url === "/register.html") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(fs.readFileSync("./public/register.html"));
        return;
    }

    if (req.url === "/login.html") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(fs.readFileSync("./public/login.html"));
        return;
    }

    if (req.url === "/dashboard.html") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(fs.readFileSync("./public/dashboard.html"));
        return;
    }

    if (req.url === "/style.css") {
        res.writeHead(200, { "Content-Type": "text/css" });
        res.end(fs.readFileSync("./public/style.css"));
        return;
    }

    if (req.url === "/script.js") {
        res.writeHead(200, { "Content-Type": "text/javascript" });
        res.end(fs.readFileSync("./public/script.js"));
        return;
    }

    // ========= REGISTER =========
    if (req.method === "POST" && req.url === "/register") {

        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            const u = JSON.parse(body);

            db.query(
                "SELECT * FROM users WHERE username=?",
                [u.username],
                (err, result) => {

                    if (result.length > 0) {
                        res.end("exists");
                    } else {
                        db.query(
                            "INSERT INTO users(username,password) VALUES(?,?)",
                            [u.username, u.password],
                            () => res.end("registered")
                        );
                    }
                }
            );
        });

        return;
    }

    // ========= LOGIN =========
    if (req.method === "POST" && req.url === "/login") {

        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            const u = JSON.parse(body);

            db.query(
                "SELECT * FROM users WHERE username=? AND password=?",
                [u.username, u.password],
                (err, result) => {

                    if (result.length > 0) {
                        res.end(result[0].id.toString());
                    } else {
                        res.end("fail");
                    }
                }
            );
        });

        return;
    }

    // ========= ADD EXPENSE =========
    if (req.method === "POST" && req.url === "/add") {

        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            const e = JSON.parse(body);

            db.query(
                "INSERT INTO expenses(amount,category,user_id,created_at) VALUES(?,?,?,CURDATE())",
                [e.amount, e.category, e.user_id],
                () => res.end("added")
            );
        });

        return;
    }

    // ========= GET MONTHLY =========
    if (req.method === "GET" && req.url.startsWith("/expenses/")) {

        const id = req.url.split("/")[2];

        db.query(
            "SELECT * FROM expenses WHERE user_id=?",
            [id],
            (err, result) => {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(result));
            }
        );

        return;
    }

    // ========= GET YEARLY =========
    if (req.method === "GET" && req.url.startsWith("/yearly/")) {

        const id = req.url.split("/")[2];

        db.query(
            "SELECT YEAR(created_at) AS year, SUM(amount) AS total FROM expenses WHERE user_id=? GROUP BY year",
            [id],
            (err, result) => {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(result));
            }
        );

        return;
    }

    // ========= DEFAULT =========
    res.writeHead(404);
    res.end("Not Found");

});


server.listen(5000, () => {
    console.log("Server running on port 5000");
});