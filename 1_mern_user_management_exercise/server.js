const app = require('./index');
const connectToDatabase = require('./config');

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`User management API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start the user management API:', error);
  process.exitCode = 1;
});