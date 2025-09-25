export const getSingleTodoService = async ({ id, user }) => {
  const todo = await todoModel.findOne({ _id: id, user });
  if (!todo) throw new Error("Todo not found or not authorized");
  return todo;
};
import todoModel from "../models/todo.model.js";

export const createTodoService = async ({ title, description, user }) => {
  const todo = new todoModel({ title, description, user });
  await todo.save();
  return todo;
};

export const getTodosService = async ({ user, status }) => {
  const filter = { user };
  if (status) filter.status = status;
  return todoModel.find(filter).sort({ createdAt: -1 });
};

export const updateTodoService = async ({ id, title, description, user }) => {
  const todo = await todoModel.findOneAndUpdate(
    { _id: id, user },
    { $set: { title, description } },
    { new: true }
  );
  if (!todo) throw new Error("Todo not found or not authorized");
  return todo;
};

export const changeStatusService = async ({ id, status, user }) => {
  const todo = await todoModel.findOneAndUpdate(
    { _id: id, user },
    { $set: { status } },
    { new: true }
  );
  if (!todo) throw new Error("Todo not found or not authorized");
  return todo;
};

export const deleteTodoService = async ({ id, user }) => {
  const todo = await todoModel.findOneAndUpdate(
    { _id: id, user },
    { $set: { status: "deleted" } },
    { new: true }
  );
  if (!todo) throw new Error("Todo not found or not authorized");
  return todo;
};
