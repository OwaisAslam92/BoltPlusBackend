import { streamProfileModel } from '_app/models';

import { connectDatabase } from './baseClient';

(async () => {
  await connectDatabase();
  try {
    // const streamProfile = await streamProfileModel.findOne({ user: "6486b8d7302c649e040ab5e6" });
    // streamProfile.privateMembers = privateMembers?.map((item) => item?.trim()?.toLowerCase());
    // streamProfile.private = true;
    // await streamProfile.save();
    console.log('# SUCCESS');
  } catch (error) {
    console.log(error);
  } finally {
    process.exit();
  }
})();

const privateMembers = [];
