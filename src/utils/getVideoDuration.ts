const { getVideoDurationInSeconds } = require('get-video-duration');

export const getVideoDuration = async (videoUrl: string) => {
  return await new Promise((resolve, reject) => {
    getVideoDurationInSeconds(videoUrl)
      .then((duration: number) => {
        resolve(duration);
      })
      .catch(() => {
        reject(null);
      });
  });
};
