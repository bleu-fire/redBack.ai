import app from './app';
import { config } from './config/env';
import { connectDB } from './config/db';

const startServer = async () => {
  // Connect to the database
  await connectDB();

  // Start the Express server
  app.listen(config.port, () => {
    console.log(`Server listening at http://localhost:${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
};

startServer();
