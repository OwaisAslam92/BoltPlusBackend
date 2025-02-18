import 'dotenv/config';

import Env from './env';

export const mongoosastic = require('mongoosastic');
export const mongoosasticPluginOptions = {
  clientOptions: {
    node: Env.ELASTIC_HOST || 'http://localhost:9200',
    auth: {
      apiKey: Env.ELASTIC_API_KEY,
    },
  },
  bulk: {
    size: 10,
    delay: 100,
  },
  saveOnSynchronize: true,
};
