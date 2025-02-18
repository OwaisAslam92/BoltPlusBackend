// Load models
import '../models/user.model';
import User from '../models/user.model';
import '../models/userProduct.model';
import '../models/userProfile.model';

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: '../../.env' });

const connectDatabase = async () => {
  console.log('#connecting database...');
  await mongoose.connect(process.env.MONGO_PATH, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected database');
};

// // Read JSON files
// export this json file via firebase cli with following command
// #bash: firebase auth:export firebase_users.json --project bolt-plus
const { users = [] } = require('./firebase_users.json');

// Import into DB
const importData = async () => {
  try {
    const f_users = users.map((mUser: any) => {
      const item = {
        ...mUser,
        providers:
          mUser.providerUserInfo && mUser.providerUserInfo.length
            ? mUser.providerUserInfo
            : mUser.email && mUser.passwordHash
            ? []
            : mUser.email && mUser.emailVerified
            ? [{ providerId: 'apple.com' }]
            : [],
      };
      delete item.providerUserInfo;
      delete item.displayName;
      return item;
    });
    await connectDatabase();
    const [user] = await User.find({ localId: { $exists: true } })
      .sort({ createdAt: -1 })
      .limit(1);
    console.log('Total users: ', f_users.length);
    if (user) {
      const newUsers = f_users.filter(({ createdAt }: any) => Number(createdAt) > Number(user.createdAt));
      console.log('New users: ', newUsers.length);
      console.log('#importing users...');
      await User.create(newUsers);
    } else {
      console.log('#importing users...');
      await User.create(f_users);
    }
    console.log('Imported Users Successfully...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

// Delete data
// Don't try this on production env. This will delete all user.
const deleteData = async () => {
  try {
    await connectDatabase();
    console.log('#deleting users...');
    await User.deleteMany({});
    console.log('Deleted Users Successfully...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

(async () => {
  if (process.argv[2] === '-i') {
    await importData();
  } else if (process.argv[2] === '-d') {
    await deleteData();
  }
})();
