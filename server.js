import dns from "node:dns";
import app from "./src/app.js";
import connectDB from "./src/config/db.js"

dns.setServers(["8.8.8.8", "8.8.4.4"]);

app.listen(3000, () => {
    connectDB();
    console.log("The server is running on port 3000")
});