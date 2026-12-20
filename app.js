import express from "express";
import cors from "cors";
import routes from "./src/routes/index.js";
import { routeNotFound, errorHandler } from "./src/middlewares/errorHandler.js";
import { sendSuccess } from "./src/utils/response.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
    return sendSuccess(res, 200, "Assignment Reminder API is running");
});

app.use("/api", routes);

app.use(routeNotFound);
app.use(errorHandler);

export default app;