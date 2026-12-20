import { config } from "./src/config/app.config.js";
import app from "./app.js";

app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
});