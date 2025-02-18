import { tagModel } from '_app/models';

import { connectDatabase } from '../baseClient';

import _ = require('lodash');

(async () => {
  await connectDatabase();
  try {
    try {
      // @ts-ignore
      await tagModel.esTruncate();
    } catch (error) {}

    const tags = await tagModel.find({});
    await tagModel.deleteMany({});
    console.log('total tags = ', tags.length);

    const chunks = _.chunk(tags, 10);
    let count = 0;
    try {
      for (const chunk of chunks) {
        const res = await tagModel.insertMany(
          chunk.map((item) => ({ name: item.name?.trim() || (item as any)?.tag?.trim(), _id: item.id })),
        );
        count += res.length;
        console.log('success: ', count);
      }
    } catch (error) {
      console.log('error: ', error);
    }
  } catch (error) {
    console.log(error);
  }
})();
