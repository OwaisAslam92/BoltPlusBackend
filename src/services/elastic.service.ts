import axios from 'axios';

import { Env } from '_app/config';
import { BaseService } from '_app/interfaces/baseService.interface';

export class ElasticService extends BaseService {
  static _sharedInstance: ElasticService = null;
  private apiClient = axios.create({
    baseURL: Env.ELASTIC_HOST,
    headers: { Authorization: `ApiKey ${Env.ELASTIC_API_KEY}` },
  });

  constructor() {
    super('elastic-service');
  }

  public static get Instance() {
    if (!ElasticService._sharedInstance) {
      ElasticService._sharedInstance = new ElasticService();
    }
    return ElasticService._sharedInstance;
  }

  public async updateIndex(payload: { index: string; id: string; doc?: any; script?: any }) {
    try {
      const { data } = await this.apiClient.post(`/${payload.index}/_update/${payload.id}`, {
        doc: payload.doc,
        script: payload.script,
      });
      return data;
    } catch (error) {
      this.logger.error(error);
    }
  }
}
