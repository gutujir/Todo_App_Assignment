import express from "express";
import jwt from "jsonwebtoken";
import {
  createTodoService,
  getTodosService,
  updateTodoService,
  changeStatusService,
  deleteTodoService,
} from "../services/todo.service.js";

const router = express.Router();

function requireAuthUI(req, res, next) {
  if (!req.cookies.token) return res.redirect("/auth/login");
  try {
    const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.redirect("/auth/login");
  }
}

// Dashboard: list todos
router.get("/", requireAuthUI, async (req, res) => {
  try {
    const status = req.query.status || "";
    const todos = await getTodosService({ user: req.userId, status });
    res.render("todos", { todos, status });
  } catch (err) {
    res.redirect("/auth/login");
  }
});

// Create todo
router.post("/", requireAuthUI, async (req, res) => {
  try {
    const { title, description } = req.body;
    await createTodoService({ title, description, user: req.userId });
    res.redirect("/todos");
  } catch (err) {
    res.redirect("/auth/login");
  }
});

// Update todo
router.patch("/:id", requireAuthUI, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    await updateTodoService({ id, title, description, user: req.userId });
    res.redirect("/todos");
  } catch (err) {
    res.redirect("/auth/login");
  }
});

// Change status
router.patch("/:id/status", requireAuthUI, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await changeStatusService({ id, status, user: req.userId });
    res.redirect("/todos");
  } catch (err) {
    res.redirect("/auth/login");
  }
});

// Delete todo (soft delete)
router.delete("/:id", requireAuthUI, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteTodoService({ id, user: req.userId });
    res.redirect("/todos");
  } catch (err) {
    res.redirect("/auth/login");
  }
});

export default router;
