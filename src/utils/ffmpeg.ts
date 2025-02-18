import { AWS_CONFIG } from '../config';
import '../config/env';
import '../models';
import NFTFeed from '../models/nftFeed.model';
import StreamFeed from '../models/streamFeed.model';
import { AwsService } from '../services/aws.service';
import { downloadFile } from './downloadFile';
import { BoltLogger } from './logger';

const mongoose = require('mongoose');
const dotenv = require('dotenv');

const fs = require('fs');
const { createFFmpeg, fetchFile } = require('@ffmpeg/ffmpeg');
// Load env vars
dotenv.config({ path: '../../.env' });

const ffmpeg = createFFmpeg({ log: true });
const connectDatabase = async () => {
  console.log('#connecting database...');
  await mongoose.connect(process.env.MONGO_PATH, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected database');
};

(async () => {
  const url = process.argv[2];
  const filename = process.argv[3];
  const folder = process.argv[4];
  const type = process.argv[5];
  if (!url || !filename || !folder || !type) {
    process.exit(0);
  }
  try {
    await ffmpeg.load();
    const input = `${Date.now()}.mp4`;
    const output = `output_${input}`;
    const tempThumbnail = `thumbnail_${Date.now()}.png`;
    ffmpeg.FS('writeFile', input, await downloadFile(url));
    await ffmpeg.run(
      '-i',
      input,
      '-codec:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-b:v',
      '6000k',
      '-preset',
      'fast',
      output,
    );

    await ffmpeg.run(
      '-i',
      input,
      '-ss',
      '00:00:01.000',
      '-vf',
      'scale=1280:720:force_original_aspect_ratio=decrease',
      '-vframes',
      '1',
      '-preset',
      'ultrafast',
      tempThumbnail,
    );

    const file = await ffmpeg.FS('readFile', output);
    const fileThumbnail = await ffmpeg.FS('readFile', tempThumbnail);

    const awsService = new AwsService();
    const key = `${folder}/${filename}-${Date.now()}.mp4`;
    const keyThumbnail = `${folder}/${filename}-${Date.now()}.png`;

    await awsService.s3Client
      .upload({
        Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
        Key: key,
        Body: Buffer.from(file),
        ContentType: 'video/mp4',
        ACL: 'public-read',
      })
      .promise();
    await awsService.s3Client
      .upload({
        Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
        Key: keyThumbnail,
        Body: Buffer.from(fileThumbnail),
        ContentType: 'image/png',
        ACL: 'public-read',
      })
      .promise();

    const videoUrl = `${AWS_CONFIG.CDN_URL}/${key}`;
    const thumbUrl = `${AWS_CONFIG.CDN_URL}/${keyThumbnail}`;

    await connectDatabase();
    if (type === 'stream') {
      const { creator }: any = await StreamFeed.findOneAndUpdate(
        { _id: filename },
        {
          video: videoUrl,
          videoOrigin: url,
          thumbnail: thumbUrl,
          processing: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ).populate('creator');
      await awsService.sendPostAvailable(creator.email, creator.fullName, filename);
    } else if (type === 'nft') {
      const { creator }: any = await NFTFeed.findOneAndUpdate(
        { _id: filename },
        {
          video: videoUrl,
          videoOrigin: url,
          thumbnail: thumbUrl,
          processing: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ).populate('creator');
      await awsService.sendPostAvailable(creator.email, creator.fullName, filename);
    }

    console.log('uploaded url: ', videoUrl);
    console.log('uploaded thumb url: ', thumbUrl);
    process.exit(0);
  } catch (error) {
    BoltLogger.getNamedLogger('ffmpeg').error(error);
    process.exit(0);
  }
})();
