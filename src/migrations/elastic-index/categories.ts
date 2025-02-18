import { SubCategoryModel } from '_app/models';

import { connectDatabase } from '../baseClient';

(async () => {
  await connectDatabase();
  try {
    // @ts-ignore
    const node = await SubCategoryModel.synchronize();
    let count = 0;

    // @ts-ignore
    node.on('data', function (err, doc) {
      count++;
      console.log('#progress: ', count);
    });

    node.on('close', function () {
      console.log('#indexed: ' + count + ' documents!');
      console.log('Success! Finishing pending tasks... will close the session in 10 sec.');
      setTimeout(() => {
        process.exit();
      }, 10000);
    });

    // @ts-ignore
    node.on('error', function (err) {
      console.log('#error: ', err);
      setTimeout(() => {
        process.exit();
      }, 10000);
    });
  } catch (error) {
    console.log(error);
  }
})();
