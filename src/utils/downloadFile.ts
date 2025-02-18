import axios from 'axios';
import * as https from 'https';

export async function downloadFile(fileUrl: string) {
  try {
    const axiosClient = axios.create({
      timeout: 300000,
      httpsAgent: new https.Agent({ keepAlive: true }),
    });
    const { data } = await axiosClient.get(fileUrl, {
      responseType: 'arraybuffer',
    });
    return await Buffer.from(data);
  } catch (error) {
    throw error;
  }
}
