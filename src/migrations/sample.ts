import { connectDatabase } from './baseClient';

(async () => {
  await connectDatabase();
  try {
    // migration script here
  } catch (error) {
    console.log(error);
  } finally {
    process.exit();
  }
})();
