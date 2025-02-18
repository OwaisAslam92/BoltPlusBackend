import * as AWS from 'aws-sdk';
import { ObjectList } from 'aws-sdk/clients/s3';
import { orderBy } from 'lodash';
import * as nodemailer from 'nodemailer';
import * as Handlebars from 'handlebars';


import { AWS_CONFIG, BOLT_APPS, BOLT_PLUS_NO_REPLY_EMAIL, EMAIL_TEMPLATES, EMAIL_TEMPLATE_SUBJECT, Env, SLACK_CONFIG } from '_app/config';
import { EMAIL_SETTING } from '_app/config/userSetting';
import {
  AntmediaFileDto,
  AntmediaInstanceDto,
  AssetFileDto,
  AwsIvsDto,
  AwsS3Dto,
  FeedFileDto,
  FileDto,
  ProfileFileDto,
  StreamFeedCreateDto,
} from '_app/dtos';
import {
  AWS_IVS_DETAIL_TYPE,
  AWS_IVS_RECORDING_STATE,
  AWS_IVS_STREAM_STATE,
  AWS_S3_WEBHOOK_OPTION,
  EVENT_TYPE,
  STREAM_RECORD_TYPE,
} from '_app/enums';
import { HttpException } from '_app/exceptions';
import { User } from '_app/interfaces';
import { BoltPartialJobs } from '_app/jobs';
import {
  antmediaWebhookModel,
  awsIvsWebhookModel,
  awsS3WebhookModel,
  streamProfileModel,
  streamRecordModel,
  trackModel,
  userModel,
} from '_app/models';
import { getSocketConnection } from '_app/socket';
import { BoltLogger, generateEmailUnsubscribeLink, getVideoDuration, mapDistrubutedNArray } from '_app/utils';

import { FeedService } from './feed.service';
import { LiveStreamService } from './liveStream.service';
import { NotificationService } from './notification.service';
import { SlackService } from './slack.service';



AWS.config.credentials = {
  accessKeyId: Env.AWS_ACCESS_KEY,
  secretAccessKey: Env.AWS_SECRET_KEY,
};

AWS.config.update({ region: Env.AWS_REGION });

AWS.config.apiVersions = {
  sesv2: '2019-09-27',
  ivs: '2020-07-14',
};

const transporter = nodemailer.createTransport({
  name: 'boltplus.tv',
  host: 'smtp-relay.gmail.com', // SMTP server's host address
  port: 25, // Port 25 is commonly used for SMTP (not recommended for public use)
  secure: false, // Use TLS/SSL if supported by the server
  auth: null, // No authentication
});

export class AwsService {
  public SESClient = new AWS.SESV2();
  public s3Client = new AWS.S3({
    endpoint: 'https://cdn.boltplus.tv', // Replace with your Storj gateway endpoint
    accessKeyId: Env.AWS_ACCESS_KEY, 
    secretAccessKey: Env.AWS_SECRET_KEY,
    s3ForcePathStyle: true
  });
  public ec2Client = new AWS.EC2();
  public ivsClient = new AWS.IVS({ region: Env.AWS_IVS_REGION });
  public awsS3Webhook = awsS3WebhookModel;
  public awsIvsWebhook = awsIvsWebhookModel;
  public antmediaWebhook = antmediaWebhookModel;
  public streamProfile = streamProfileModel;
  public streamRecord = streamRecordModel;
  public track = trackModel;
  public user = userModel;
  public slackService = SlackService.getInstance();
  public notificationService = NotificationService.getInstance();
  public liveStreamService = LiveStreamService.Instance;
  public feedService = FeedService.getInstance();

  static _sharedInstance: AwsService = null;

  static getInstance() {
    if (!AwsService._sharedInstance) {
      AwsService._sharedInstance = new AwsService();
    }
    return AwsService._sharedInstance;
  }

  public async getAntmediaInstances(): Promise<AntmediaInstanceDto[]> {
    return AWS_CONFIG.ANTMEDIA_PRODUCTION_SERVER_IDS;
  }

  public async restartAntmediaInstance(instance: AntmediaInstanceDto) {
    if (!Env.IS_PROD) {
      throw new HttpException(400, 'Unsupported feature on this environment.');
    }
    const ec2Client = new AWS.EC2({ region: AWS_CONFIG.REGIONS[instance.region] });
    return new Promise((resolve, reject) => {
      ec2Client.rebootInstances({ InstanceIds: [instance.id] }, (err, data) => {
        BoltLogger.getNamedLogger('aws-service').debug({ err, data });
        if (!err) {
          resolve(true);
          return;
        }
        reject(err);
      });
    });
  }

  public async sendAdminInviteEmail(email: string, sender: string, receiver_name: string, link: string) {
    if (Env.IS_TESTING) {
      // skip sending email on test env
      return;
    }
    
    // Email options
    const mailOptions = {
      from: BOLT_PLUS_NO_REPLY_EMAIL,
      to: email,
      subject: EMAIL_TEMPLATE_SUBJECT.ADMIN_INVITE,
      html: this.renderTempalte(EMAIL_TEMPLATES.ADMIN_INVITE, { "user_name":receiver_name, "sender_name": sender, "verify_link": link }),
      //text: 'Hello, this is a test email sent using nodemailer without authentication!',
    };

    return await transporter.sendMail(mailOptions);  

    const params: AWS.SESV2.SendEmailRequest = {
      Content: {
        Template: {
          TemplateName: EMAIL_TEMPLATES.ADMIN_INVITE,
          TemplateData: `{ "user_name":"${receiver_name}", "sender_name": "${sender}", "verify_link": "${link}" }`,
        },
      },
      Destination: {
        ToAddresses: [email],
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };
    return await this.SESClient.sendEmail(params).promise();
  }

  public async sendEmailVerification(email: string, name: string, link: string) {
    if (Env.IS_TESTING) {
      // skip sending email on test env
      return;
    }


          // Email options
    const mailOptions = {
      from: BOLT_PLUS_NO_REPLY_EMAIL,
      to: email,
      subject: EMAIL_TEMPLATE_SUBJECT.EMAIL_VERIFICATION,
      html: this.renderTempalte(EMAIL_TEMPLATES.EMAIL_VERIFICATION, { "user_name":name, "verify_link": link }),
      //text: 'Hello, this is a test email sent using nodemailer without authentication!',
    };

    return await transporter.sendMail(mailOptions);  

    const params: AWS.SESV2.SendEmailRequest = {
      Content: {
        Template: {
          TemplateName: EMAIL_TEMPLATES.EMAIL_VERIFICATION,
          TemplateData: `{ "user_name":"${name}", "verify_link": "${link}" }`,
        },
      },
      Destination: {
        ToAddresses: [email],
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };
    return await this.SESClient.sendEmail(params).promise();
  }

  public async sendResetPassword(email: string, name: string, link: string) {
    if (Env.IS_TESTING) {
      // skip sending email on test env
      return;
    }

      // Email options
    const mailOptions = {
      from: BOLT_PLUS_NO_REPLY_EMAIL,
      to: email,
      subject: EMAIL_TEMPLATE_SUBJECT.RESET_PASSWORD,
      html: this.renderTempalte(EMAIL_TEMPLATES.RESET_PASSWORD, { "user_name":name, "user_email": email, "reset_link": link }),
      //text: 'Hello, this is a test email sent using nodemailer without authentication!',
    };

    return await transporter.sendMail(mailOptions);  

    const params: AWS.SESV2.SendEmailRequest = {
      Content: {
        Template: {
          TemplateName: EMAIL_TEMPLATES.RESET_PASSWORD,
          TemplateData: `{ "user_name":"${name}", "user_email": "${email}", "reset_link": "${link}" }`,
        },
      },
      Destination: {
        ToAddresses: [email],
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };
    return await this.SESClient.sendEmail(params).promise();
  }

  public renderTempalte(tempalteHTML: string, param: object){
    const template: HandlebarsTemplateDelegate = Handlebars.compile(tempalteHTML);

    const htmlContent: string = template(param);

    return htmlContent;
  }

  public async sendPostAvailable(email: string, name: string, feedId: string) {
    if (Env.IS_TESTING) {
      // skip sending email on test env
      return;
    }

        // Email options
        const mailOptions = {
          from: BOLT_PLUS_NO_REPLY_EMAIL,
          to: email,
          subject: EMAIL_TEMPLATE_SUBJECT.VIDEO_AVAILABLE,
          html: this.renderTempalte(EMAIL_TEMPLATES.VIDEO_AVAILABLE, { "user_name":name, "post_link": BOLT_APPS.BOLT_TV_WEBAPP+'/feed/'+feedId }),
          //text: 'Hello, this is a test email sent using nodemailer without authentication!',
        };
    
        return await transporter.sendMail(mailOptions); 

    const params: AWS.SESV2.SendEmailRequest = {
      Content: {
        Template: {
          TemplateName: EMAIL_TEMPLATES.VIDEO_AVAILABLE,
          TemplateData: `{ "user_name":"${name}", "post_link": "${BOLT_APPS.BOLT_TV_WEBAPP}/feed/${feedId}" }`,
        },
      },
      Destination: {
        ToAddresses: [email],
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };
    return await this.SESClient.sendEmail(params).promise();
  }

  public async sendLiveStreamingEventEmail(users: User[], streamer: User) {
    if (Env.IS_TESTING) {
      // skip sending email on test env
      return;
    }

    if (users?.length === 0) {
      return;
    }
    users.map(async function(user: User) {
      const mailOptions = {
          from: BOLT_PLUS_NO_REPLY_EMAIL,
          to: user.email,
          subject: EMAIL_TEMPLATE_SUBJECT.LIVE_STREAM_EVENT,
          html: this.renderTemplate(EMAIL_TEMPLATES.LIVE_STREAM_EVENT, {
            "streamer_name":streamer.fullName,
            "streamer_username":streamer.username,
            "user_name":"Boltplus User",
            "stream_title":streamer.streamProfile.title,
            "avatar_url":streamer.photoUrl,
            "cover_url":streamer.streamProfile.thumbnail,
            "stream_link":BOLT_APPS.BOLT_TV_WEBAPP+'/'+streamer.username,
            "unsubscribe_link":BOLT_APPS.BOLT_TV_WEBAPP+'/settings'
          }),
      };
      await transporter.sendMail(mailOptions);
  }.bind(this));

  return await true;
  
    const params: AWS.SESV2.SendBulkEmailRequest = {
      BulkEmailEntries: users.map((user) => ({
        Destination: { ToAddresses: [user.email] },
        ReplacementEmailContent: {
          ReplacementTemplate: {
            ReplacementTemplateData: `{
          \"streamer_name\":\"${streamer.fullName}\",
          \"streamer_username\":\"${streamer.username}\",
          \"user_name\":\"${user.fullName}\",
          \"stream_title\":\"${streamer.streamProfile.title}\",
          \"avatar_url\":\"${streamer.photoUrl}\",
          \"cover_url\":\"${streamer.streamProfile.thumbnail}\",
          \"stream_link\":\"${BOLT_APPS.BOLT_TV_WEBAPP}/${streamer.username}\",
          \"unsubscribe_link\":\"${generateEmailUnsubscribeLink(user.id, EMAIL_SETTING.STREAMING_LIVE).link}\"
        }`,
          },
        },
      })),
      DefaultContent: {
        Template: {
          TemplateName: EMAIL_TEMPLATES.LIVE_STREAM_EVENT,
          TemplateData: `{
            \"streamer_name\":\"${streamer.fullName}\",
            \"streamer_username\":\"${streamer.username}\",
            \"user_name\":\"Boltplus User\",
            \"stream_title\":\"${streamer.streamProfile.title}\",
            \"avatar_url\":\"${streamer.photoUrl}\",
            \"cover_url\":\"${streamer.streamProfile.thumbnail}\",
            \"stream_link\":\"${BOLT_APPS.BOLT_TV_WEBAPP}/${streamer.username}\",
            \"unsubscribe_link\":\"${BOLT_APPS.BOLT_TV_WEBAPP}/settings\"
          }`,
        },
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };

    return await this.SESClient.sendBulkEmail(params).promise();
  }

  public async createEmailTemplate(templateName: string, subject: string, html: string) {
    // return await this.SESClient.deleteEmailTemplate({ TemplateName: "LiveStreamEvent" }).promise();
    // import raw html file like this.
    // subject: email subject
    // const html = fs.readFileSync(__dirname + "/../emailTemplates/live-stream.html", "utf8").toString();
    // const subject = "{{streamer_name}} is Live";
    // const templateName = "LiveStreamEvent";

    const params: AWS.SESV2.CreateEmailTemplateRequest = {
      TemplateName: templateName,
      TemplateContent: {
        Subject: subject,
        Html: html,
      },
    };
    return await this.SESClient.createEmailTemplate(params).promise();
  }

  public async updateEmailTemplate(templateName: string, subject: string, html: string) {
    const params: AWS.SESV2.UpdateEmailTemplateRequest = {
      TemplateName: templateName,
      TemplateContent: {
        Subject: subject,
        Html: html,
      },
    };
    return await this.SESClient.updateEmailTemplate(params).promise();
  }

  public async createFeedPresignedS3Url(fileData: FeedFileDto) {
    const key = `feed/${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 100000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS };
  }

  public async createProfilePresignedS3Url(fileData: ProfileFileDto) {
    const key = `profile/${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 100000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS };
  }

  public async createAssetPresignedS3Url(fileData: AssetFileDto) {
    const key = `assets/${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 100000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS };
  }

  public async createBoltplusPresignedS3Url(fileData: AssetFileDto) {
    const key = `${fileData.folder}/${fileData.name}`;
    const data = this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 100000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS };
  }

  public async createAntmediaPresignedS3Url(fileData: AntmediaFileDto) {
    const key = `${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.ANTMEDIA_LINEAR_VIDEOS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.ANTMEDIA_LINEAR_VIDEOS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 100000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.BUCKET_PUBLIC_URLS.ANTMEDIA_LINEAR_VIDEOS };
  }

  public async createLinearPresignedS3Url(fileData: AntmediaFileDto) {
    const key = `${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.LINEAR_VIDEOS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.LINEAR_VIDEOS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 10000000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.BUCKET_PUBLIC_URLS.LINEAR_VIDEOS };
  }


  public async createVodPresignedS3Url(fileData: AntmediaFileDto) {
    const key = `${fileData.folder}/${fileData.name}`;
    const data = await this.s3Client.createPresignedPost({
      Bucket: AWS_CONFIG.BUCKETS.LINEAR_VIDEOS,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: AWS_CONFIG.BUCKETS.LINEAR_VIDEOS },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 10000000000],
      ],
    });
    return { ...data, url: AWS_CONFIG.BUCKET_PUBLIC_URLS.LINEAR_VIDEOS };
  }

  public async createPresignedS3Url(fileData: FileDto) {
    const key = `${fileData.folder}/${fileData.name}`;
    return await this.s3Client.createPresignedPost({
      Bucket: fileData.bucket,
      Fields: {
        key,
      },
      Expires: 3600,
      Conditions: [
        { bucket: fileData.bucket },
        ['eq', '$acl', 'public-read'],
        { 'Content-Type': fileData.type },
        ['content-length-range', 0, 536870912],
      ],
    });
  }

  public async checkObjectExist(Bucket: string, Key: string) {
    return await new Promise((resolve) => {
      this.s3Client.headObject(
        {
          Bucket,
          Key,
        },
        (error) => {
          resolve(error ? false : true);
        },
      );
    });
  }

  public async copyObject(Bucket: string, CopySource: string, Key: string) {
    return await new Promise((resolve) => {
      this.s3Client.copyObject(
        {
          Bucket,
          CopySource,
          Key,
        },
        (error) => {
          resolve(error ? false : true);
        },
      );
    });
  }

  public async deleteObject(Bucket: string, Key: string) {
    return await new Promise((resolve) => {
      this.s3Client.deleteObject(
        {
          Bucket,
          Key,
        },
        (error) => {
          resolve(error ? false : true);
        },
      );
    });
  }

  public async deleteObjects(Bucket: string, Objects: any[]) {
    return await new Promise((resolve) => {
      this.s3Client.deleteObjects(
        {
          Bucket,
          Delete: { Objects },
        },
        (error) => {
          console.log(error);
          resolve(error ? false : true);
        },
      );
    });
  }

  public async listObjects(Bucket: string, Prefix: string) {
    return await new Promise((resolve) => {
      this.s3Client.listObjects(
        {
          Bucket,
          Prefix,
        },
        (error, data: AWS.S3.Types.ListObjectsOutput) => {
          if (error) {
            console.log(error);
            resolve([]);
          }
          resolve(data.Contents);
        },
      );
    });
  }

  public async emptyS3Directory(Bucket: string, Prefix: string) {
    const objects = (await this.listObjects(Bucket, Prefix)) as any[];
    if (objects.length > 0) {
      const deleteObject: any[] = [];
      objects.forEach((content) => {
        deleteObject.push({ Key: content.Key });
      });

      await this.deleteObjects(Bucket, deleteObject);

      const existingObjects = (await this.listObjects(Bucket, Prefix)) as any[];
      if (existingObjects.length > 0) {
        this.emptyS3Directory(Bucket, Prefix);
      }
    }
  }

  public async handleAwsS3Webhook(option: string, awsS3Data: AwsS3Dto, headers: any) {
    await this.awsS3Webhook.create({ ...awsS3Data, headers });

    const { s3 }: any = awsS3Data;
    let streamKey = '';

    switch (option) {
      case AWS_S3_WEBHOOK_OPTION.STREAM:
        streamKey = s3.object.key.replace('streams/', '').replace('_adaptive.m3u8', '') || '';
        if (streamKey) {
          BoltPartialJobs.handleStreamRecordFile({ streamKey, key: s3.object.key, status: 'created' });
        }
        break;
      case AWS_S3_WEBHOOK_OPTION.PREVIEW:
        streamKey = s3.object.key.replace('previews/', '').split('_finished')[0] || '';
        if (streamKey) {
          BoltPartialJobs.handleStreamPreviewFile({ streamKey, key: s3.object.key, status: 'created' });
        }
        break;
    }
  }

  public async handleAwsIvsWebhook(awsIvsData: AwsIvsDto, headers: any) {
    const eventId = awsIvsData.id;
    delete awsIvsData.id;
    await this.awsIvsWebhook.create({ ...awsIvsData, eventId, headers });
    const { detail }: any = awsIvsData;

    switch (awsIvsData['detail-type']) {
      case AWS_IVS_DETAIL_TYPE.STREAM_STATE_CHANGE:
        let update;
        let status = '';
        let color;

        switch (detail.event_name) {
          case AWS_IVS_STREAM_STATE.STREAM_START:
            update = { isLive: true };
            status = 'Online';
            color = '#00FF00';
            break;

          case AWS_IVS_STREAM_STATE.STREAM_END:
            update = { isLive: false };
            status = 'Offline';
            color = '#FF0000';
            break;

          default:
            return;
        }

        const user = await this.liveStreamService.handleUserLiveStream(detail.channel_name, !!update.isLive);

        getSocketConnection().sendEvent('notification', EVENT_TYPE.STREAM, {
          channelId: detail.channel_name,
          ...update,
        });
        if (status.trim().length > 0) {
          const message = `Streamer Update: *<${BOLT_APPS.BOLT_TV_WEBAPP}/${user.username}|${user.firstName} ${user.lastName}>* went ${status}!`;
          await this.slackService.sendWebhookMessage(SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT, message, color);
        }
        break;

      case AWS_IVS_DETAIL_TYPE.RECORDING_STATE_CHANGE:
        switch (detail.recording_status) {
          case AWS_IVS_RECORDING_STATE.RECORDING_END:
            if (detail.recording_duration_ms > 300000) {
              const streamProfile: any = await this.streamProfile
                .findOne({ user: detail.channel_name })
                .populate('user');
              const streamStart = await this.awsIvsWebhook.findOne({
                'detail.recording_session_id': detail.recording_session_id,
              });
              const views = await this.track.count({
                endpoint: `/entity/${streamProfile.user.username}`,
                createdAt: { $gte: streamStart.createdAt },
              });
              const thumbnails = await this.getS3FilesFromFolder(
                detail.recording_s3_bucket_name,
                `${detail.recording_s3_key_prefix}/media/thumbnails`,
              );
              const record = await this.streamRecord.create({
                user: streamProfile.user._id,
                url: `${AWS_CONFIG.CDN_URL.IVS_LIVE_STREAM_RECORDS}/${detail.recording_s3_key_prefix}/media/hls/master.m3u8`,
                thumbnail: `${AWS_CONFIG.CDN_URL.IVS_LIVE_STREAM_RECORDS}/${detail.recording_s3_key_prefix}/media/thumbnails/thumb0.jpg`,
                thumbnails: mapDistrubutedNArray(
                  orderBy(thumbnails, 'LastModified').map(
                    (item) => `${AWS_CONFIG.CDN_URL.IVS_LIVE_STREAM_RECORDS}/${item.Key}`,
                  ),
                  10,
                ),
                title: streamProfile.title,
                description: streamProfile.description || '',
                protocol: STREAM_RECORD_TYPE.HLS,
                views,
                duration: detail.recording_duration_ms / 1000,
                streamSession: streamProfile.lastStreamSession,
                categories: streamProfile.categories || [],
                deleted: !!streamProfile?.private,
              });

              // create auto feed post
              if (streamProfile?.disableAutoRewindPost || streamProfile?.private) {
                return;
              }
              await this.feedService.createStreamFeed2(
                {
                  rewind: record.id,
                } as StreamFeedCreateDto,
                record.user,
              );
            }
            break;

          default:
            break;
        }
        break;
    }
  }

  public async createIvsChannel(userId: string) {
    return new Promise((resolve, reject) => {
      this.ivsClient.createChannel(
        {
          authorized: false,
          latencyMode: 'LOW',
          name: userId,
          recordingConfigurationArn: Env.AWS_STREAM_RECORDING_S3_BUCKET,
          type: 'STANDARD',
        },
        function (err, data) {
          if (err) {
            console.log(err);
            resolve({
              url: '',
              streamEndpoint: '',
              streamKey: '',
              ivsArn: '',
            });
          } else {
            resolve({
              url: data.channel.playbackUrl,
              streamEndpoint: data.channel.ingestEndpoint,
              streamKey: data.streamKey.value,
              ivsArn: data.channel.arn,
            });
          }
        },
      );
    });
  }

  public async updateIvsChannel(updateData: any) {
    return new Promise((resolve, reject) => {
      this.ivsClient.updateChannel(updateData, function (err, data) {
        if (err) {
          console.log(err);
          reject({});
        } else {
          resolve({});
        }
      });
    });
  }

  public async getS3FilesFromFolder(bucket: string, folder: string): Promise<ObjectList> {
    return new Promise((resolve, reject) => {
      this.s3Client.listObjectsV2({ Bucket: bucket, Delimiter: '/', Prefix: folder + '/' }, (error, data) => {
        if (error) {
          resolve([]);
        }
        resolve(data.Contents);
      });
    });
  }

  public async deleteOldStreamRecords() {
    const today = new Date();
    today.setDate(today.getDate() - 6);
    const streamRecords = await this.streamRecord.find({ createdAt: { $lte: today }, deleted: true });
    await Promise.all(
      streamRecords.map(async (record) => {
        const bucketFolder = record.url
          .replace(`${AWS_CONFIG.CDN_URL.IVS_LIVE_STREAM_RECORDS}/`, '')
          .replace('media/hls/master.m3u8', '');
        await this.emptyS3Directory(AWS_CONFIG.BUCKETS.IVS_RECORDS, bucketFolder);
      }),
    );
    await this.streamRecord.updateMany({ createdAt: { $lte: today } }, { deleted: true });
  }

  public async stopStream(channelArn: string) {
    await this.ivsClient.stopStream({ channelArn });
  }

  public async resetStreamKey(arn: string, streamKey: string) {
    if (arn) {
      const { streamKeys } = await this.ivsClient.listStreamKeys({ channelArn: arn }).promise();
      // console.log(streamKeys, "streamKeys");
      // streamKeys.map((key) => {
      //   if (key. == streamKey) {

      //   }
      // })
      streamKeys.length && (await this.ivsClient.deleteStreamKey({ arn: streamKeys[0]?.arn as string }).promise());
      const newKey = await this.ivsClient.createStreamKey({ channelArn: arn }).promise();
      return newKey.streamKey.value;
    }
  }

  public async sendSuspendAccountEmail(email: string, template: string, name: string, supportEmail: string) {

    // Email options
    const mailOptions = {
      from: BOLT_PLUS_NO_REPLY_EMAIL,
      to: email,
      subject: EMAIL_TEMPLATE_SUBJECT.SUSPEND_ACCOUNT,
      html: this.renderTempalte(EMAIL_TEMPLATES.SUSPEND_ACCOUNT, { "user_name":name, "support_email": supportEmail }),
      //text: 'Hello, this is a test email sent using nodemailer without authentication!',
    };

    return await transporter.sendMail(mailOptions);  
   
    const params: AWS.SESV2.SendEmailRequest = {
      Content: {
        Template: {
          TemplateName: template,
          TemplateData: `{ "user_name":"${name}", "support_email": "${supportEmail}" }`,
        },
      },
      Destination: {
        ToAddresses: [email],
      },
      FromEmailAddress: BOLT_PLUS_NO_REPLY_EMAIL,
    };
    return await this.SESClient.sendEmail(params).promise();
  }
}
