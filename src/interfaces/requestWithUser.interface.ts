import { Request } from 'express';

import { AdminUser, User } from './user.interface';

export interface RequestWithUser extends Request {
  user: AdminUser | User;
}
