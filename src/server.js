const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const initializeDatabase = require("./config/db");

const SERVER_PORT = process.env.PORT || 5000;

async function bootstrap() {
  await initializeDatabase();

  app.listen(SERVER_PORT, () => {
    console.log(`API server listening on http://localhost:${SERVER_PORT}`);
  });
}

bootstrap();
