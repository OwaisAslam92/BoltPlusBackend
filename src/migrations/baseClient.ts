import 'dotenv/config';
import * as mongoose from 'mongoose';
import 'reflect-metadata';

import { Env } from '_app/config';

// Load env vars

export const connectDatabase = async () => {
  console.log('#connecting database...');
  await mongoose.connect(Env.MONGO_PATH);
  console.log('Connected database');
};
