import * as bcrypt from 'bcrypt';
import { FirebaseScrypt } from 'firebase-scrypt';
import * as moment from 'moment';
import mongoose, { AnyObject } from 'mongoose';
import * as Papa from 'papaparse';

import { BOLT_APPS, Env, STATIC_QUERY } from '_app/config';
import { COUNTRY_MAP } from '_app/config/countries';
import {
  AcceptAdminInviteDto,
  BaseTimeRangeDto,
  CreateAdminUserDto,
  StreamProfileDto, // SuspendUserDto,
  SuspendAccountDto,
  TransactionDto,
  UpdateAdminUserDto,
  UpdateProfileDto,
  UpdateStreamRecordDto,
  UserActivityDto,
  UserOnboardingDto,
  UserSettingDto,
  WalletConnectDto,
} from '_app/dtos';
import {
  BoltProvider,
  BoltWallet,
  CHANNEL_STREAM_PROTOCOL,
  DirectionType,
  STATUS,
  TRANSACTION_STATUS,
  VERIFICATION_TYPE,
} from '_app/enums';
import { AlreadyExistsException, HttpException, NotFoundException, UserAlreadyExistsException } from '_app/exceptions';
import { StreamRecord, User } from '_app/interfaces';
import { BoltPartialJobs } from '_app/jobs';
import {
  adminUserModel,
  boltIdModel,
  boltTransactionModel,
  channelModel,
  payoutTransactionModel,
  streamProfileModel,
  streamRecordModel,
  streamSessionModel,
  trackModel,
  userActivityModel,
  userFollowModel,
  userModel,
  userProfileModel,
  userSettingModel,
  verificationModel,
} from '_app/models';
import { getSocketClients } from '_app/socket';
import {
  FACETS,
  Formatter,
  LOOK_UPS,
  PROJECTIONS,
  PageParams,
  ProfileQuery,
  SocketNotifier,
  TransactionUtils,
  UserFollowersQuery,
  Validator,
  generateAdminInviteLink,
  generateEmailVerificationLink,
  generateResetPasswordLink,
  getDateRangeFilterFromQuery,
  mapFeaturedItems,
  parseVerificationToken,
  timer,
} from '_app/utils';

import { AuthenticationService } from './authentication.service';
import { AwsService } from './aws.service';
import { ChannelService } from './channel.service';
import { FeedService } from './feed.service';
import { MailerLiteService } from './mailerlite.service';

export class UserService {
  public adminUser = adminUserModel;
  public user = userModel;
  public userProfile = userProfileModel;
  public userSetting = userSettingModel;
  public boltId = boltIdModel;
  public verificationModel = verificationModel;
  public streamProfile = streamProfileModel;
  public channel = channelModel;
  public userFollow = userFollowModel;
  public track = trackModel;
  public userActivity = userActivityModel;
  public streamRecord = streamRecordModel;
  public boltTransaction = boltTransactionModel;
  public payoutTransaction = payoutTransactionModel;
  public streamSession = streamSessionModel;

  private awsService = AwsService.getInstance();
  private feedService = FeedService.getInstance();

  static _sharedInstance: UserService = null;

  static getInstance() {
    if (!UserService._sharedInstance) {
      UserService._sharedInstance = new UserService();
    }
    return UserService._sharedInstance;
  }

  public async getUserByEmail(email: string, isAdmin: boolean = false) {
    const regExp = new RegExp(`^${email}$`, 'gi');
    if (isAdmin) {
      return await this.adminUser
        .findOne({ email: { $regex: regExp } })
        .populate({ path: 'role', populate: 'permissions' });
    } else {
      return await this.user
        .findOne({ email: { $regex: regExp } })
        .populate('profile')
        .populate({ path: 'streamProfile', populate: { path: 'categories', select: 'id name' } })
        .populate('nftProfile')
        .populate('followers')
        .populate('following')
        .populate('settings')
        .populate('activities');
    }
  }

  public async checkBoltId(id: string, currentUserId?: string) {
    if (BOLT_APPS.BOLT_PLUS_STATIC_URLS.includes(id?.toLowerCase())) {
      return true;
    }
    const data : any = await this.boltId
    .findOne({ url: new RegExp('^' + id + '$', 'i'), ...(currentUserId && { originId: { $ne: currentUserId } }) })
    .populate({
      path: 'originId',
      select: STATIC_QUERY.RestrictedUserQuery,
    });
    if (data && data.originId && data.originId.vods) {
      await data.populate({
        path: 'originId.vods',
        match: { inProgress: false }
      });
    }
    return await data;
  }

  public async getUserById(id: string, currentUserId?: string) {
    const users = await this.user.aggregate(ProfileQuery(id, currentUserId), { allowDiskUse: true });
    if (!currentUserId) {
      delete users?.[0]?.streamProfile;
      return users?.[0];
    }

    if (currentUserId && users?.[0]?.streamProfile?.private) {
      const currentUser = await this.user.findById(currentUserId);

      // check private member invited
      const hasAccessPermission =
        currentUser?.id?.toString() === users?.[0]?.id ||
        users?.[0]?.streamProfile?.privateMembers?.includes(currentUser?.email?.toLowerCase()) ||
        Validator.isBoltMemberEmail(currentUser?.email?.toLocaleLowerCase());

      if (!hasAccessPermission) {
        delete users?.[0]?.streamProfile;
      }
    }

    delete users?.[0]?.streamProfile?.privateMembers;

    return users[0];
  }

  public async updateProfile(userId: string, profileData: UpdateProfileDto) {
    if (profileData.username) {
      // check unique username excluding current user
      const duplication = await this.checkBoltId(profileData.username?.toLowerCase(), userId);
      if (duplication) {
        throw new HttpException(400, 'User name already exists.');
      }
    }

    await this.user.findByIdAndUpdate(userId, {
      username: profileData.username,
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      photoUrl: profileData.photoUrl,
    });

    await this.boltId.findOneAndUpdate(
      { type: 'user', originId: userId },
      { url: profileData.username, type: 'user', originId: userId },
      { upsert: true },
    );
    delete profileData.username;
    delete profileData.firstName;
    delete profileData.lastName;
    delete profileData.photoUrl;

    const profile = await this.userProfile.updateOne({ user: userId }, profileData, { upsert: true });
    await this.user.findByIdAndUpdate(userId, { profile: new mongoose.Types.ObjectId(profile.upsertedId) });

    //const streamProfile = await this.streamProfile.findOne({ user: userId });
    //if (!streamProfile.isLive) {
    //  await this.awsService.updateIvsChannel({
    //    arn: streamProfile.ivsArn,
    //    type: 'STANDARD',
    //  });
    //}

    return await this.user
      .findById(userId)
      .populate('profile')
      .populate('streamProfile')
      .populate('nftProfile')
      .populate('followers')
      .populate('following')
      .populate('settings');
  }

  public async getUsers(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [
            { email: new RegExp(query, 'i') },
            { username: new RegExp(query, 'i') },
            {
              $expr: {
                $regexMatch: {
                  input: { $concat: ['$firstName', ' ', '$lastName'] },
                  regex: query,
                  options: 'i',
                },
              },
            },
          ],
        }
      : {};
    const userQuery = this.user.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      userQuery.sort({ fullName: 1 });
    } else {
      userQuery.sort({ createdAt: -1 });
    }
    const total = await this.user.find().merge(userQuery).skip(0).limit(null).countDocuments();
    const users = await userQuery;
    return {
      data: users || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async exportUserEmails() {
    const emails = await this.user.find({ email: { $exists: true } }).sort({ createdAt: -1 });
    const csv = Papa.unparse(
      emails.map(({ email, fullName, localId, createdAt }) => ({
        email,
        fullName,
        firebaseId: localId,
        joinedDate: moment(Number(createdAt)).format('MMM DD, yyyy'),
      })),
    );
    return csv;
  }

  public async sendEmailVerification(user: User) {
    const { link, token } = generateEmailVerificationLink(user.email);
    await this.awsService.sendEmailVerification(user.email, user.fullName, link);
    await this.verificationModel.updateOne(
      { email: user.email, type: 'email-verify' },
      { token, email: user.email, type: 'email-verify' },
      { upsert: true },
    );
    return true;
  }

  public async verifyUserEmail(token: string) {
    const { email } = parseVerificationToken(token) as { email: string };
    const verification = await this.verificationModel.findOneAndRemove({ token, email });
    if (verification) {
      const user = await this.user.findOneAndUpdate({ email }, { emailVerified: true });
      MailerLiteService.getInstance().addSubscriberToMailerLite(user);
      return user;
    } else {
      throw new HttpException(404, "Link doesn't exist or expired.");
    }
  }

  // Reset Password

  public async sendResetPasswordEmail(user: User) {
    const { link, token } = generateResetPasswordLink(user.email);
    await this.awsService.sendResetPassword(user.email, user.fullName, link);
    await this.verificationModel.updateOne(
      { email: user.email, type: 'reset-password' },
      { token, email: user.email, type: 'reset-password' },
      { upsert: true },
    );
    return true;
  }

  public async resetPassword(token: string, password: string) {
    const { email } = parseVerificationToken(token) as { email: string };
    const verification = await this.verificationModel.findOneAndRemove({ token, email });
    if (verification) {
      const hash_config = {
        signerKey: Env.FIREBASE_AUTH_SIGNER_KEY,
        saltSeparator: Env.FIREBASE_AUTH_SALT_SEPARTOR,
        rounds: 8,
        memCost: 14,
      };
      const scrypt = new FirebaseScrypt(hash_config);
      const hashedPassword = await scrypt.hash(password, Env.FIREBASE_AUTH_SALT_SEPARTOR);

      return await this.user.findOneAndUpdate(
        { email },
        { passwordHash: hashedPassword, salt: Env.FIREBASE_AUTH_SALT_SEPARTOR },
      );
    } else {
      throw new HttpException(404, 'Invalid link or expired.');
    }
  }

  // Admin user
  public async createAdminUser(userData: CreateAdminUserDto) {
    if (await this.adminUser.findOne({ email: userData.email })) {
      throw new UserAlreadyExistsException(userData.email, true);
    }

    const adminUser = await this.adminUser.create({
      ...userData,
      status: STATUS.PENDING,
    });

    const inviteObj = generateAdminInviteLink(adminUser.email);
    await this.verificationModel.updateOne(
      { email: adminUser.email, type: VERIFICATION_TYPE.ADMIN_INVITE },
      { token: inviteObj.token, email: adminUser.email, type: VERIFICATION_TYPE.ADMIN_INVITE },
      { upsert: true },
    );

    const sender = await this.getAdminUser(userData.invitedBy);
    this.awsService.sendAdminInviteEmail(adminUser.email, sender.fullName, adminUser.fullName, inviteObj.link);

    return adminUser;
  }

  public async validateAdminInviteToken(inviteToken: string) {
    const payload: any = parseVerificationToken(inviteToken);
    const tokenData = await this.verificationModel.findOne({
      token: inviteToken,
      type: VERIFICATION_TYPE.ADMIN_INVITE,
    });
    const user = await this.adminUser.findOne({ email: payload?.email });

    if (!payload || !tokenData || !user) {
      throw new HttpException(404, 'Invalid verification token or expired.');
    }

    return user;
  }

  public async acceptAdminInvite(data: AcceptAdminInviteDto) {
    const user = await this.validateAdminInviteToken(data.token);
    if (user.email !== data.email) {
      throw new HttpException(404, "Invited email doesn't match");
    }
    const password = await bcrypt.hash(data.password, 10);
    const newUser = await this.adminUser
      .findByIdAndUpdate(user.id, { ...data, password, status: STATUS.ACTIVE }, { new: true })
      .populate('role');
    await this.verificationModel.deleteOne({ email: user?.email, type: VERIFICATION_TYPE.ADMIN_INVITE });
    return newUser;
  }

  public async updateAdminUser(adminUserId: string, userData: UpdateAdminUserDto) {
    const user = await this.adminUser.findById(adminUserId);
    if (!user) {
      throw new NotFoundException('Admin User');
    }
    const updatedUser = await this.adminUser.findByIdAndUpdate(adminUserId, userData, { new: true });
    return updatedUser;
  }

  public async getAdminUser(id: string) {
    return await this.adminUser.findById(id).populate({ path: 'role', populate: 'permissions' });
  }

  public async deleteAdminUser(adminUserId: string) {
    const adminUser = await this.adminUser.findByIdAndDelete(adminUserId);
    return adminUser;
  }

  public async getAdminUsers(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [
            { email: new RegExp(query, 'i') },
            { firstName: new RegExp(query, 'i') },
            { lastName: new RegExp(query, 'i') },
          ],
        }
      : {};
    const userQuery = this.adminUser.find(filter).skip(skip).limit(limit);
    const total = await this.adminUser.find().merge(userQuery).skip(0).limit(null).countDocuments();
    const adminUsers = await userQuery.populate('role').sort({ createdAt: 1 });
    return {
      data: adminUsers || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async createStreamProfile(user: User, streamProfileData: StreamProfileDto) {
    if (Env.IS_TESTING) {
      return;
    }
    const channel: any = await this.awsService.createIvsChannel(user.id);
    await this.streamProfile.create({
      user: user._id,
      ...streamProfileData,
      protocol: CHANNEL_STREAM_PROTOCOL.HLS,
      ...channel,
    });
    return;
  }

  public async createAllStreamProfiles() {
    const users = await this.user.find();
    await Promise.all(
      users.map(async (user, index) => {
        await timer(200 * index);
        const channel: any = await this.awsService.createIvsChannel(user.id);
        await this.streamProfile.findOneAndUpdate({ user: user._id }, { ...channel });
      }),
    );
  }

  public async updateStreamer(user: User, streamerId: string, streamProfileData: StreamProfileDto) {
    const streamProfile = await this.streamProfile.findByIdAndUpdate(streamerId, streamProfileData);
    return;
  }

  public async updateStreamProfile(userId: string, streamProfileData: StreamProfileDto) {
    const res = await this.streamProfile.findOneAndUpdate({ user: userId }, streamProfileData, { new: true });

    // notify to live streamers
    SocketNotifier.notifyStreamDetails(getSocketClients().get(userId?.toString()), res.toJSON());
    return;
  }

  public async getStreamers(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const streamers = await this.streamProfile.aggregate([
      {
        $lookup: {
          from: 'user_profiles',
          as: 'profile',
          localField: 'user',
          foreignField: 'user',
        },
      },
      {
        $unwind: '$profile',
      },
      {
        $lookup: {
          from: 'users',
          as: 'user',
          localField: 'user',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $match: query
          ? {
              $or: [
                { title: new RegExp(query, 'i') },
                { 'user.email': new RegExp(query, 'i') },
                { 'user.username': new RegExp(query, 'i') },
                { firstName: new RegExp(query, 'i') },
                { lastName: new RegExp(query, 'i') },
              ],
            }
          : {},
      },
      {
        $sort: orderBy ? { title: 1 } : { createdAt: -1 },
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
      {
        $addFields: {
          id: '$_id',
        },
      },
    ]);
    const total = await this.streamProfile.aggregate([
      {
        $lookup: {
          from: 'user_profiles',
          as: 'profile',
          localField: 'user',
          foreignField: 'user',
        },
      },
      {
        $unwind: '$profile',
      },
      {
        $lookup: {
          from: 'users',
          as: 'user',
          localField: 'user',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $match: query
          ? {
              $or: [
                { title: new RegExp(query, 'i') },
                { 'user.email': new RegExp(query, 'i') },
                { 'user.username': new RegExp(query, 'i') },
                { firstName: new RegExp(query, 'i') },
                { lastName: new RegExp(query, 'i') },
              ],
            }
          : {},
      },
    ]);
    return {
      data: streamers,
      page: Number(page),
      limit: Number(limit),
      total: total.length,
    };
  }

  public async getLiveStreamers(page: number, limit: number, requester?: User, category?: string) {
    let filter: any = { isLive: true };
    if (category) {
      filter = { ...filter, categories: new mongoose.Types.ObjectId(category) };
    }

    const data = await this.streamProfile.aggregate(
      [
        { $match: { ...filter } },
        { ...LOOK_UPS.COMMON_PROFILE },
        { $unwind: '$profile' },
        { ...LOOK_UPS.COMMON_USER },
        { $unwind: '$user' },
        { $addFields: { stream_profile: '$$ROOT' } },
        { $unset: ['stream_profile.user', 'stream_profile.profile'] },
        { $sort: { updatedAt: -1 } },
        {
          $lookup: {
            from: 'user_follows',
            localField: 'user._id',
            foreignField: 'leader',
            as: 'followers',
          },
        },
        {
          $project: {
            _id: '$user._id',
            username: '$user.username',
            boltId: '$user.username',
            photoUrl: '$user.photoUrl',
            fullName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
            'stream_profile.availableCountries': 1,
            'stream_profile.categories': 1,
            'stream_profile.enableTip': 1,
            'stream_profile.isLive': 1,
            'stream_profile.tags': 1,
            'stream_profile.languages': 1,
            'stream_profile.preview': 1,
            'stream_profile.protocol': 1,
            'stream_profile.restrictedCountries': 1,
            'stream_profile.thumbnail': 1,
            'stream_profile.private': 1,
            'stream_profile.privateMembers': 1,
            'stream_profile.title': 1,
            'stream_profile.url': 1,
            followers: { $size: '$followers' },
          },
        },
        { ...FACETS.pagination(page, limit) },
      ],
      { allowDiskUse: true },
    );

    const list = data[0]?.data?.map((item: any) => {
      if (item?.stream_profile?.private) {
        const hasAccessPermission =
          requester?.id?.toString() === item?.id ||
          item?.stream_profile?.privateMembers?.includes(requester?.email?.toLowerCase()) ||
          Validator.isBoltMemberEmail(requester?.email?.toLowerCase());

        if (!hasAccessPermission) {
          delete item?.stream_profile;
        }
      }

      delete item?.stream_profile?.privateMembers;
      return item;
    });

    return {
      data: list,
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getTrendingStreamers(currentUser: User) {
    const { data: streamers } = await this.getLiveStreamers(1, 5, currentUser);
    if (streamers.length == 5) {
      return streamers;
    } else {
      const liveStreams = await ChannelService.getInstance().getTrendingChannelsV2(5 - streamers.length);
      return [...streamers, ...liveStreams];
    }
  }

  public async getFeaturedLives(params: PageParams) {
    const featuredCountLimit = 20;
    const streamers = await this.streamProfile
      .find(
        { isLive: true, private: { $ne: true } },
        { url: 1, thumbnail: 1, title: 1, description: 1, updatedAt: 1, liveCount: 1 },
      )
      .populate('user', 'username photoUrl')
      .populate('streamSession', 'createdAt')
      .sort({ liveCount: -1 })
      .limit(featuredCountLimit);
    const channels = await ChannelService.getInstance().getTrendingChannelsV2(featuredCountLimit - streamers.length);

    return mapFeaturedItems([...streamers, ...channels]);
  }

  public async deleteUser(userId: string) {
    await this.user.findByIdAndDelete(userId);
    await this.userProfile.findOneAndDelete({ user: userId });
    await this.boltId.findOneAndDelete({ originId: userId });
    return;
  }

  public async completeOnboarding(userId: string, data: UserOnboardingDto) {
    await this.boltId.findOneAndUpdate(
      { type: 'user', originId: userId },
      { url: data.username, type: 'user', originId: userId },
      { upsert: true },
    );
    await this.user.findOneAndUpdate({ _id: userId }, { username: data.username, agreedTos: true, agreedPolicy: true });
    delete data.username;
    await this.updateProfile(userId, data as UpdateProfileDto);
    const user = await this.user.findById(userId);
    const { token } = AuthenticationService.getInstance().createToken({ user });
    return { token, user };
  }

  public async followUser(follow: boolean, leaderId: string, userId: string) {
    if (follow) {
      await this.userFollow.findOneAndUpdate({ leader: leaderId, user: userId }, {}, { upsert: true });
    } else {
      await this.userFollow.findOneAndDelete({ leader: leaderId, user: userId });
    }
    return true;
  }

  public async getAnalytics(user: User) {
    const followers = await this.userFollow.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                leader: user._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          months: [
            {
              $match: {
                leader: user._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          years: [
            {
              $match: {
                leader: user._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                total: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);
    const impressions = await this.track.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                endpoint: `/entity/${user.username}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          months: [
            {
              $match: {
                endpoint: `/entity/${user.username}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          years: [
            {
              $match: {
                endpoint: `/entity/${user.username}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                total: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);
    return { followers, impressions };
  }

  public async getUserByWallet(walletAddress: string, wallet: BoltWallet, nonce?: string) {
    const user = await this.user.findOne({
      providers: { $elemMatch: { walletAddress } },
    });

    if (!user) {
      return null;
    }

    if (!nonce) {
      return user;
    }

    await this.user.updateOne(
      { _id: user._id },
      {
        $pull: {
          providers: { walletAddress },
        },
      },
    );
    const res = await this.user.findOneAndUpdate(
      { _id: user._id },
      {
        $push: { providers: { providerId: BoltProvider.WALLET, walletAddress, wallet, nonce } },
      },
      { returnOriginal: false },
    );
    return res;
  }

  public async connectWallet(data: WalletConnectDto, user: User) {
    // check already connected user account
    const existingConnectedUser = await this.user.findOne({
      providers: { $elemMatch: { walletAddress: data.walletAddress } },
      _id: { $ne: user._id },
    });

    if (existingConnectedUser) {
      throw new AlreadyExistsException('This wallet is already connected to another user.');
    }

    // remove duplicated wallet connect
    await this.user.updateOne(
      { _id: user._id },
      {
        $pull: {
          providers: { $or: [{ walletAddress: data.walletAddress }, { wallet: data.wallet }] },
        },
      },
    );
    const res = await this.user.findOneAndUpdate(
      { _id: user._id },
      {
        $push: { providers: { providerId: 'wallet', walletAddress: data.walletAddress, wallet: data.wallet } },
      },
      { returnOriginal: false },
    );
    return { providers: res.providers.filter(({ providerId }) => providerId === 'wallet') };
  }

  public async disconnectWallet(walletAddress: string, user: User) {
    const res = await this.user.findOneAndUpdate(
      { _id: user._id },
      { $pull: { providers: { walletAddress } } },
      { returnOriginal: false },
    );
    return { providers: res.providers.filter(({ providerId }) => providerId === 'wallet') };
  }

  public async getSettings(userId: string) {
    const settings = await this.userSetting.findOne({ user: new mongoose.Types.ObjectId(userId) });
    return settings;
  }

  public async updateSettings(data: UserSettingDto, userId: string) {
    const settings = await this.userSetting.findOneAndUpdate(
      { user: new mongoose.Types.ObjectId(userId) },
      { ...data },
      { returnOriginal: false, upsert: true },
    );
    return settings;
  }

  public async getUserFollowers(user: User, userId: string, limit: number, page: number) {
    const data = await this.user.aggregate(UserFollowersQuery(page, limit, userId, user._id, {}, {}), {
      allowDiskUse: true,
    });
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserTopFollower(userId: string, dateFilter: AnyObject) {
    const data = await this.user.aggregate(UserFollowersQuery(1, 1, userId, userId, dateFilter, { followers: -1 }), {
      allowDiskUse: true,
    });
    return data[0]?.data && data[0]?.data[0];
  }

  public async getUserFollowings(
    user: User,
    userId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
  ) {
    const filter = query
      ? {
          $or: [{ username: new RegExp(query, 'i') }, { fullName: new RegExp(query, 'i') }],
        }
      : {};
    const userQuery = this.userFollow
      .find({ user: userId })
      .populate({
        path: 'leader',
        select: 'username firstName lastName photoUrl',
        populate: { path: 'followed', match: () => ({ user: user?._id }) },
      })
      .skip(skip)
      .limit(limit);
    const total = await this.userFollow.find().merge(userQuery).skip(0).limit(null).countDocuments();
    const users = await userQuery;
    return {
      data: users || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getStreamEventSubscribers(streamerId: string, page: number = 1) {
    // length of emails send per job cycle, SES rate limit is 20 emails per sec
    const limit = 20;

    const data = await this.userFollow.aggregate([
      { $match: { leader: new mongoose.Types.ObjectId(streamerId) } },
      {
        $lookup: {
          from: 'user_settings',
          as: 'settings',
          localField: 'user',
          foreignField: 'user',
        },
      },
      {
        $match: { 'settings.emailStreamingLive': { $ne: false } },
      },
      {
        $lookup: {
          from: 'users',
          as: 'user',
          localField: 'user',
          foreignField: '_id',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          id: '$user._id',
          username: '$user.username',
          email: '$user.email',
          photoUrl: '$user.photoUrl',
          fullName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
        },
      },
      {
        $facet: {
          data: [{ $match: {} }, { $skip: (page - 1) * limit }, { $limit: limit }],
          pagination: [{ $count: 'count' }],
        },
      },
    ]);
    return {
      data: (data[0]?.data || []) as User[],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async createUserActivity(data: UserActivityDto, userId: string) {
    const activity = await this.userActivity.findOneAndUpdate(
      { user: new mongoose.Types.ObjectId(userId), event: new mongoose.Types.ObjectId(data.event) },
      { ...data, user: userId },
      { returnOriginal: false, upsert: true },
    );
    return activity;
  }

  public async getUserStreamRecords(userId: string, limit: number, page: number, skip: number) {
    const recordQuery = this.streamRecord
      .find({ user: userId, url: { $ne: 'Not exist' }, deleted: { $ne: true } })
      .populate({ path: 'categories', select: 'id name' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await this.streamRecord.find().merge(recordQuery).skip(0).limit(null).countDocuments();
    const streamRecords = await recordQuery;
    return {
      data: streamRecords || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getUserTopStream(userId: string, dateFilter: AnyObject) {
    const streams = await this.streamRecord
      .find({ user: userId, ...dateFilter, deleted: { $ne: true } })
      .sort({ views: -1 })
      .limit(1);
    return streams[0];
  }

  public async getTotalEarningByUser(userId: string, filter?: BaseTimeRangeDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(filter);
    const res = await this.boltTransaction.aggregate([
      {
        $match: {
          ...dateFilter,
          receiverType: 'user',
          receiver: new mongoose.Types.ObjectId(userId),
          status: TRANSACTION_STATUS.SUCCEEDED,
        },
      },
      { $group: { _id: '$paymentMethod', total: { $sum: '$amount' } } },
      { $project: { _id: 0, paymentMethod: '$_id', total: 1 } },
    ]);

    return TransactionUtils.mapEarningTotal(res);
  }

  public async getTotalWithdrawByUser(userId: string, filter: BaseTimeRangeDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(filter);
    const res = await this.payoutTransaction.aggregate([
      {
        $match: {
          ...dateFilter,
          requesterType: 'user',
          requester: new mongoose.Types.ObjectId(userId),
          status: TRANSACTION_STATUS.SUCCEEDED,
        },
      },
      { $group: { _id: '$payoutMethod', total: { $sum: '$amount' } } },
      { $project: { _id: 0, payoutMethod: '$_id', total: 1 } },
    ]);
    return TransactionUtils.mapWithdrawTotal(res);
  }

  public async getTotalBalanceByUser(userId: string) {
    const [totalEarningResult] = await this.boltTransaction.aggregate([
      {
        $match: {
          receiverType: 'user',
          receiver: new mongoose.Types.ObjectId(userId),
          status: TRANSACTION_STATUS.SUCCEEDED,
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
      { $project: { total: 1 } },
    ]);

    const [totalWithdrawResult] = await this.payoutTransaction.aggregate([
      {
        $match: {
          requesterType: 'user',
          requester: new mongoose.Types.ObjectId(userId),
          status: TRANSACTION_STATUS.SUCCEEDED,
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
      { $project: { total: 1 } },
    ]);

    const totalEarning = totalEarningResult?.total || 0;
    const totalWithdraw = totalWithdrawResult?.total || 0;
    return { total: totalEarning - totalWithdraw };
  }

  public async getEarningsByUser(userId: string, filter: TransactionDto, limit: number, page: number) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(filter);
    const paymentMethod = TransactionUtils.QueryTypeTranactionMap[filter?.type];
    const data = await this.boltTransaction.aggregate(
      [
        {
          $match: {
            ...dateFilter,
            receiverType: 'user',
            receiver: new mongoose.Types.ObjectId(userId),
            ...(paymentMethod ? { paymentMethod } : {}),
            status: TRANSACTION_STATUS.SUCCEEDED,
          },
        },
        {
          $lookup: {
            from: 'users',
            as: 'sender',
            localField: 'sender',
            foreignField: '_id',
          },
        },
        { $set: { sender: { $first: '$sender' } } },
        { ...PROJECTIONS.BoltTransaction },
        {
          $sort: filter?.orderBy
            ? { createdAt: -1, [filter?.orderBy as string]: filter?.direction === DirectionType.ASC ? -1 : 1 }
            : { createdAt: -1 },
        },
        { ...FACETS.pagination(page, limit) },
      ],
      { allowDiskUse: true },
    );
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getWithdrawsByUser(userId: string, filter: TransactionDto, limit: number, page: number) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(filter);
    const payoutMethod = TransactionUtils.QueryTypeTranactionWithdrawMap[filter?.type];
    const data = await this.payoutTransaction.aggregate(
      [
        {
          $match: {
            ...dateFilter,
            requesterType: 'user',
            requester: new mongoose.Types.ObjectId(userId),
            ...(payoutMethod ? { payoutMethod } : {}),
          },
        },
        { ...PROJECTIONS.PayoutTransactions },
        {
          $sort: filter?.orderBy
            ? { createdAt: -1, [filter?.orderBy as string]: filter?.direction === DirectionType.ASC ? -1 : 1 }
            : { createdAt: -1 },
        },
        { ...FACETS.pagination(page, limit) },
      ],
      { allowDiskUse: true },
    );
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserTotalBoltReceived(userId: string) {
    const totalBolts = await this.boltTransaction.aggregate([
      { $match: { receiverType: 'user', receiver: new mongoose.Types.ObjectId(userId.toString()) } },
      { $group: { _id: null, count: { $sum: '$bolt' } } },
    ]);
    return totalBolts[0] ? totalBolts[0].count : 0;
  }

  public async getDailyLiveStreamingReport(lastDays = 1) {
    try {
      const startDate = moment().utc().subtract(lastDays, 'days').startOf('day').toDate();
      const endDate = moment(startDate)
        .utc()
        .add(lastDays - 1, 'days')
        .endOf('day')
        .toDate();

      const filter = { createdAt: { $gte: startDate, $lte: endDate } };
      const data = await this.streamRecord.aggregate(
        [
          { $match: filter },
          {
            $group: {
              _id: '$user',
              duration: { $sum: '$duration' },
            },
          },
          {
            $lookup: {
              from: 'users',
              as: 'user',
              localField: '_id',
              foreignField: '_id',
            },
          },
          { $unwind: '$user' },
          {
            $project: {
              _id: 0,
              duration: 1,
              username: '$user.username',
              userId: '$user._id',
              country: '$user.country',
              registerDate: '$user.createdAt',
            },
          },
          {
            $sort: { duration: -1 },
          },
        ],
        { allowDiskUse: true },
      );
      const total = await this.streamRecord.aggregate(
        [
          { $match: { user: { $in: data?.map((item) => item.userId) } } },
          {
            $group: {
              _id: '$user',
              duration: { $sum: '$duration' },
            },
          },
          {
            $project: {
              _id: 1,
              duration: 1,
            },
          },
        ],
        { allowDiskUse: true },
      );
      const totalDailyDuration = Formatter.secondsToDuration(
        data?.reduce((prev, current) => prev + current.duration, 0),
      );
      const list = data?.map((item) => ({
        ...item,
        formattedDuration: Formatter.secondsToDuration(item.duration),
        totalDuration: Formatter.secondsToDuration(
          total?.find((sItem) => sItem._id?.toString() === item.userId?.toString())?.duration,
        ),
        country: COUNTRY_MAP.find((cItem) => cItem.code === item.country)?.name || item.country,
        country_flag: COUNTRY_MAP.find((cItem) => cItem.code === item.country)?.emoji,
        newStreamer:
          item.duration === total?.find((sItem) => sItem._id?.toString() === item.userId?.toString())?.duration,
      }));
      return {
        total: totalDailyDuration,
        uniqueStreamers: list?.length,
        newStreamers: list?.filter((item) => item.newStreamer).length,
        data: list,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  public async getStreamRecord(userId: string, recordId: string) {
    const record = await this.streamRecord.findById(recordId).populate({ path: 'categories', select: 'id name' });
    if (!record) {
      throw new NotFoundException('Video record');
    }
    return record;
  }

  public async updateStreamRecord(userId: string, recordId: string, data: UpdateStreamRecordDto) {
    const record = await this.streamRecord.findById(recordId);
    if (!record) {
      throw new NotFoundException('Video record');
    }

    if (record.user?.toString() !== userId) {
      throw new HttpException(404, 'Permission denied');
    }

    let newData: mongoose.UpdateQuery<StreamRecord & mongoose.Document<any, any, any>> = { ...data };
    if (data.thumbnail && !record.thumbnails?.includes(data.thumbnail)) {
      // new custom thumbnail detected
      newData = { ...newData, thumbnails: [data.thumbnail, ...record.thumbnails] };
    }

    const newRecord = await this.streamRecord
      .findByIdAndUpdate(record.id, newData, {
        new: true,
      })
      .populate({ path: 'categories', select: 'id name' });

    return newRecord;
  }

  public async deleteStreamRecord(userId: string, recordId: string) {
    const record = await this.streamRecord.findByIdAndUpdate(recordId, { deleted: true });
    if (!record) {
      throw new NotFoundException('Video record');
    }

    if (record.user?.toString() !== userId) {
      throw new HttpException(404, 'Permission denied');
    }

    await this.feedService.deleteStreamFeedByRewind(recordId);
    return true;
  }

  public async suspendAccountByAdmin(data: SuspendAccountDto) {
    const { admin, user, suspended } = data;
    if (suspended) {
      await this.user.findByIdAndUpdate(user, { suspended, suspendedBy: admin, suspendedAt: new Date() });
    } else {
      await this.user.findByIdAndUpdate(user, { suspended, suspendedBy: null, suspendedAt: null });
    }
    // BoltPartialJobs.handleSuspendAccount({ user: user, suspended });
    BoltPartialJobs.handleRewindStreamRecordsAndFeed(data);
    data.resetStreamKey && BoltPartialJobs.handleResetStreamKey(data);
    data.sendEmail && BoltPartialJobs.handleSuspendAccountEmail(data);

    return true;
  }

  public async resetStreamKey(data: { admin?: string; user: string; resetStreamKey: boolean }) {
    // const { user } = data;
    // BoltPartialJobs.handleResetStreamKey(data);
    const { user, resetStreamKey } = data;
    const profile = await this.streamProfile.findOne({ user });
    this.awsService.stopStream(profile.ivsArn);
    if (resetStreamKey) {
      // console.log(profile.streamKey, "old streamkey");
      const streamKey = await this.awsService.resetStreamKey(profile?.ivsArn, profile?.streamKey);
      profile?.streamKey ?? (await this.streamProfile.findOneAndUpdate({ user }, { streamKey }));
      // console.log(streamKey, "newStreamKey");
    }

    return true;
  }
}
