import express from "express";
import userAuth from "../middlewares/userAuth.middleware.js";
import {
  createTodo,
  getTodos,
  updateTodo,
  changeStatus,
  deleteTodo,
  getSingleTodo,
} from "../controllers/todo.controller.js";

const todoRouter = express.Router();

todoRouter.post("/", userAuth, createTodo);
todoRouter.get("/", userAuth, getTodos);
todoRouter.get("/:id", userAuth, getSingleTodo);
todoRouter.patch("/:id", userAuth, updateTodo);
todoRouter.patch("/:id/status", userAuth, changeStatus);
todoRouter.delete("/:id", userAuth, deleteTodo);

export default todoRouter;
