// Load models
import User from '../../models/user.model';
import { connectDatabase } from '../baseClient';

const importData = async () => {
  try {
    await connectDatabase();

    // @ts-ignore
    const userNode = User.synchronize();
    let count = 0;

    // @ts-ignore
    userNode.on('data', function (err, doc) {
      count++;
      console.log('#progress: ', count);
    });

    userNode.on('close', function () {
      console.log('#indexed: ' + count + ' documents!');
    });

    // @ts-ignore
    userNode.on('error', function (err) {
      console.log('#error: ', err);
      setTimeout(() => {
        process.exit();
      }, 2000);
    });
  } catch (err) {
    console.error(err);
  }
};

(async () => {
  if (process.argv[2] === '-i') {
    await importData();
  }
})();
