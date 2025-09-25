import express from "express";
import expressEjsLayouts from "express-ejs-layouts";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/mongodb.js";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import authRouter from "./routes/auth.route.js";
import todoRouter from "./routes/todo.route.js";
import uiAuthRouter from "./routes/ui-auth.route.js";
import uiTodoRouter from "./routes/ui-todo.route.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// EJS setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressEjsLayouts);
app.set("layout", "layout");
app.use(expressEjsLayouts); // <-- Add this line
app.set("layout", "layout"); // <-- Optional: set default layout
app.use("/public", express.static(path.join(__dirname, "../public")));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(methodOverride("_method"));

// Home page route
app.get("/", async (req, res) => {
  const token = req.cookies && req.cookies.token;
  if (token) {
    try {
      const jwt = require("jsonwebtoken");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userModel = require("./models/user.model.js");
      const user = await userModel.findById(decoded.id).lean();
      if (user) {
        return res.render("home-user", { title: "TodoPro - Dashboard", user });
      }
    } catch (err) {
      // Invalid token, treat as guest
    }
  }
  res.render("home-guest", { title: "TodoPro - Welcome" });
});

// UI routes
app.use("/auth", uiAuthRouter);
app.use("/todos", uiTodoRouter);

// API routes
app.use("/api/auth", authRouter);
app.use("/api/todos", todoRouter);

app.listen(PORT, () => {
  connectDB();
  console.log(`Server is running on port ${PORT}`);
});
