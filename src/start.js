import dotenv from "dotenv";
dotenv.config();
import app from "./server.js";
import connectDB from "./config/mongodb.js";

const PORT = process.env.PORT || 3000;

console.log(
  "SMTP_USER:",
  process.env.SMTP_USER
    ? process.env.SMTP_USER.slice(0, 3) + "***"
    : "undefined"
);
console.log("SMTP_PASSWORD:", process.env.SMTP_PASSWORD ? "***" : "undefined");

app.listen(PORT, () => {
  connectDB();
  console.log(`Server is running on port ${PORT}`);
});
