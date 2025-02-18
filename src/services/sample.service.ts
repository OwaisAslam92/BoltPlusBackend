import { BaseService } from '_app/interfaces/baseService.interface';

export class SampleService extends BaseService {
  // public sample = sampleModel;
  static _sharedInstance: SampleService = null;

  constructor() {
    super('sample-service');
  }

  public static get Instance() {
    if (!SampleService._sharedInstance) {
      SampleService._sharedInstance = new SampleService();
    }
    return SampleService._sharedInstance;
  }

  public async get() {
    return { success: true };
  }
}
