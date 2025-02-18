import Tag from '../../models/tag.model';
import { connectDatabase } from '../baseClient';

(async () => {
  await connectDatabase();
  try {
    // @ts-ignore
    const tagNode = await Tag.synchronize();
    let count = 0;

    // @ts-ignore
    tagNode.on('data', function (err, doc) {
      count++;
      console.log('#progress: ', count);
    });

    tagNode.on('close', function () {
      console.log('#indexed: ' + count + ' documents!');
      console.log('Success! You can now close this console.');
    });

    // @ts-ignore
    tagNode.on('error', function (err) {
      console.log('#error: ', err);
      setTimeout(() => {
        process.exit();
      }, 2000);
    });
  } catch (error) {
    console.log(error);
  }
})();
