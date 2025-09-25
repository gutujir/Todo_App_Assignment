import app from "./server.js";
import connectDB from "./config/mongodb.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  connectDB();
  console.log(`Server is running on port ${PORT}`);
});
