import "dotenv/config";
import createApp from "#/app.js";
import db from "#/db/database.js";

const PORT = process.env.PORT || 3001;

const app = createApp(db);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
