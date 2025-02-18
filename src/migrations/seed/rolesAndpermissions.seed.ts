import * as mongoose from 'mongoose';

import { ADMIN_PANEL_GROUP } from '_app/enums';

import AdminRole from '../../models/adminRole.model';
import AdminUser from '../../models/adminUser.model';
import Permission from '../../models/permission.model';
import { data } from './data/rolesAndPermissions';

const dotenv = require('dotenv');
// Load env vars
dotenv.config({ path: '../../.env' });

const connectDatabase = async () => {
  console.log('#connecting database...');
  await mongoose.connect(process.env.MONGO_PATH);
  console.log('Connected database');
};

// // Import into DB
const importData = async () => {
  try {
    await connectDatabase();
    await Permission.deleteMany({});
    await AdminRole.deleteMany({});

    const permissions = await Permission.insertMany(data);
    console.log('# Added permission counts:', permissions.length);

    // Create Super Admin Role
    const superAdminRole = await AdminRole.create({
      name: 'Admin',
      description: 'Super Admin Role',
      permissions: permissions.map(({ _id }) => _id),
    });
    console.log('# Created Super Admin Role');

    // Create Super Manager Role
    await AdminRole.create({
      name: 'Super Manager',
      description: 'Super Manager Role',
      permissions: permissions.filter((permission) => permission.group !== 'admin').map(({ _id }) => _id),
    });
    console.log('# Created Super Manager Role');

    // Create Content Manager Role
    await AdminRole.create({
      name: 'Content Manager',
      description: 'Content Manager Role',
      permissions: permissions
        .filter((permission) => permission.group === 'common' || permission.group === 'contents')
        .map(({ _id }) => _id),
    });
    console.log('# Created Content Manager Role');

    // Create Basic Role
    const basicRole = await AdminRole.create({
      name: 'Basic',
      description: 'Access only dashboard',
      permissions: permissions.filter((permission) => permission.group === ADMIN_PANEL_GROUP.COMMON),
    });
    // Assign basic, super admin roles
    await AdminUser.updateMany({}, { role: basicRole.id });
    await AdminUser.findOneAndUpdate({ email: 'admin@bolt.global' }, { role: superAdminRole.id });

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit();
  }
};

(async () => {
  if (process.argv[2] === '-i') {
    await importData();
  }
})();
