import {
  createTodoService,
  getTodosService,
  getSingleTodoService,
  updateTodoService,
  changeStatusService,
  deleteTodoService,
} from "../services/todo.service.js";

export const getSingleTodo = async (req, res) => {
  const { id } = req.params;
  try {
    const todo = await getSingleTodoService({ id, user: req.userId });
    res.json({ success: true, todo });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const createTodo = async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.json({ success: false, message: "Title is required" });
  try {
    const todo = await createTodoService({
      title,
      description,
      user: req.userId,
    });
    res.json({ success: true, todo });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getTodos = async (req, res) => {
  const { status } = req.query;
  try {
    const todos = await getTodosService({ user: req.userId, status });
    res.json({ success: true, todos });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const updateTodo = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  try {
    const todo = await updateTodoService({
      id,
      title,
      description,
      user: req.userId,
    });
    res.json({ success: true, todo });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const changeStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!["pending", "completed", "deleted"].includes(status)) {
    return res.json({ success: false, message: "Invalid status" });
  }
  try {
    const todo = await changeStatusService({ id, status, user: req.userId });
    res.json({ success: true, todo });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteTodo = async (req, res) => {
  const { id } = req.params;
  try {
    const todo = await deleteTodoService({ id, user: req.userId });
    res.json({ success: true, todo });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
