import { exec } from 'child_process';

import { MediaItem } from '_app/interfaces';
import { nftFeedModel, streamFeedModel } from '_app/models';
import { downloadFile } from '_app/utils';

import { AWS_CONFIG } from '../config';
import { AwsService } from './aws.service';

import { createFFmpeg } from '@ffmpeg/ffmpeg';

interface ProcessVideoType {
  originUrl: string;
  id: string;
  folder: string;
  type: 'stream' | 'nft';
}

interface ProcessSingleFeedVideo {
  feedId: string;
  item: MediaItem;
  type: 'stream' | 'nft';
}

const processFeedVideo = ({ originUrl, id, folder, type }: ProcessVideoType) => {
  console.log(`yarn run ffmpeg -i ${originUrl} -o ${id} -f ${folder} -t ${type}`);
  exec(`yarn run ffmpeg -i ${originUrl} -o ${id} -f ${folder} -t ${type}`);
};

const processSingleFeedVideo = async (data: ProcessSingleFeedVideo): Promise<boolean> => {
  //const ffmpeg = createFFmpeg({     corePath: '/root/backend_bolt/node_modules/@ffmpeg/core/dist/ffmpeg-core.wasm',// Move up from build/
  //  log: true });
  const { feedId, item, type } = data;
  const folder = `feed/${type}`;
  const filename = item._id;
  return new Promise(async (resolve, reject) => {
    try {
    //  await ffmpeg.load();

      const input = `${filename}-${Date.now()}.mp4`;
      const output = `output_${input}`;
      const tempThumbnail = `thumbnail_${Date.now()}.png`;

      // Download the file first
      const fs = require('fs');
      const downloadedData = await downloadFile(item.url); 
      await fs.writeFileSync(input, downloadedData); 

      await new Promise((resolve, reject) => {
        exec(`ffmpeg -i "${input}" -codec:v libx264 -pix_fmt yuv420p -b:v 6000k -preset fast "${output}"`, (error, stdout, stderr) => {
          if (error) {
            reject(error); 
          } else {
            resolve({ stdout, stderr }); 
          }
        });
      });
    
      await new Promise((resolve, reject) => {
        exec(`ffmpeg -i "${input}" -ss 00:00:01.000 -vf "scale=1280:720:force_original_aspect_ratio=decrease" -vframes 1 -preset ultrafast "${tempThumbnail}"`, (error, stdout, stderr) => {
          if (error) {
            reject(error); 
          } else {
            resolve({ stdout, stderr }); 
          }
        });
      });

      /*
      ffmpeg.FS('writeFile', input, await downloadFile(item.url));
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
*/
      const file = await fs.readFileSync(output); 
      const fileThumbnail = await fs.readFileSync(tempThumbnail); 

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

      const videoUrl = `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${key}`;
      const thumbUrl = `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${keyThumbnail}`;

      if (type === 'stream') {
        await streamFeedModel.findOneAndUpdate(
          { _id: feedId, 'items._id': item._id },
          {
            $set: {
              'items.$.url': videoUrl,
              'items.$.videoOrigin': item.url,
              'items.$.thumbnail': thumbUrl,
            },
          },
        );
      } else if (type === 'nft') {
        await nftFeedModel.findOneAndUpdate(
          { _id: feedId, 'items._id': item._id },
          {
            $set: {
              'items.$.video': videoUrl,
              'items.$.videoOrigin': item.url,
              'items.$.thumbnail': thumbUrl,
            },
          },
        );
      }

      await fs.unlinkSync(input);
      await fs.unlinkSync(output);
      await fs.unlinkSync(tempThumbnail);

      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
};


const processSingleVodVideo = async (data: any): Promise<boolean> => {
  //const ffmpeg = createFFmpeg({     corePath: '/root/backend_bolt/node_modules/@ffmpeg/core/dist/ffmpeg-core.wasm',// Move up from build/
  //const filename = item._id;
  const folder = data.folderPath;

  return new Promise(async (resolve, reject) => {
    try{
      await new Promise((resolve, reject) => {
        exec(`mkdir -p "${folder}" && cd "${folder}" && \
ffmpeg -i "${data.rawFileUrl}" \
-map 0:v:0 -map 0:a:0 \
-c:v:0 libx264 -c:a:0 aac -b:v:0 800k -s:v:0 640x360 -b:a:0 96k \
-map 0:v:0 -map 0:a:0 \
-c:v:1 libx264 -c:a:1 aac -b:v:1 1400k -s:v:1 1280x720 -b:a:1 128k \
-map 0:v:0 -map 0:a:0 \
-c:v:2 libx264 -c:a:2 aac -b:v:2 2400k -s:v:2 1920x1080 -b:a:2 192k \
-var_stream_map "v:0,a:0 v:1,a:1 v:2,a:2" \
-hls_time 5 -hls_playlist_type vod \
-master_pl_name master.m3u8 \
-hls_segment_filename "segment_%v_%03d.ts" \
playlist_%v.m3u8 \
-vf "thumbnail,scale=640:360" -frames:v 1 thumbnail.jpg \
&& cd -`, (error, stdout, stderr) => {
          if (error) {
            reject(error); 
          } else {
            resolve({ stdout, stderr }); 
          }
        });
      });

      const fs = require('fs');
      const files = fs.readdirSync(folder);
      const awsService = new AwsService();
      // Iterate through all the files/folders in the directory
      for (const file of files) {
        const fullPath = folder+'/'+file;
        const fileBuffer = await fs.readFileSync(fullPath)
        await awsService.s3Client
        .upload({
          Bucket: AWS_CONFIG.BUCKETS.BOLT_PLUS,
          Key: fullPath,
          Body: Buffer.from(fileBuffer),
          //ContentType: 'video/mp4',
          ACL: 'public-read',
        })
        .promise();
      }
      fs.rmSync(folder.split('/')[0], { recursive: true, force: true });
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
};

export default {
  processFeedVideo,
  processSingleFeedVideo,
  processSingleVodVideo
};
