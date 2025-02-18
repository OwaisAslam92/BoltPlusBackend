import axios from 'axios';

import { Env } from '_app/config';
import { CHANNEL_SOURCE_TYPE } from '_app/enums';
import { HttpException } from '_app/exceptions';

export class FfmpegRunnerService {
  static _sharedInstance: FfmpegRunnerService = null;

  static getInstance() {
    if (!FfmpegRunnerService._sharedInstance) {
      FfmpegRunnerService._sharedInstance = new FfmpegRunnerService();
    }
    return FfmpegRunnerService._sharedInstance;
  }

  public createSession = async (name: string, url: string, type: CHANNEL_SOURCE_TYPE, format?: string) => {
    let command = '';
    switch (type) {
      case CHANNEL_SOURCE_TYPE.YOUTUBE:
        command = `ffmpeg -re -i $(yt-dlp -f ${format} -g ${url}) -http_persistent 0 -c:v libx264 -g 50 -filter:v scale=1280:720 -profile:v baseline -r 25 -c:a aac -ac 1 -ar 44100 -b:a 128K -b:v 1300k -tune zerolatency -f flv ${Env.ANTMEDIA_RTMP_URL}/YouTube/${name}`;
        break;
      case CHANNEL_SOURCE_TYPE.HLSFW:
        command = `ffmpeg -re -i ${url} -http_persistent 0 -c:v libx264 -g 50 -filter:v scale=1280:720 -profile:v baseline -r 25 -c:a aac -ac 1 -ar 44100 -b:a 128K -b:v 1300k -tune zerolatency -f flv ${Env.ANTMEDIA_RTMP_URL}/HLSFW/${name}`;
        break;
      default:
        break;
    }
    try {
      await axios.post(`${Env.FFMPEG_RUNNER_URL}/communications`, {
        name,
        command,
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching top gainer');
    }
  };

  public deleteSession = async (name: string) => {
    await axios.delete(`${Env.FFMPEG_RUNNER_URL}/communications/${name}`);
  };
}
