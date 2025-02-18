import { LINK_TYPE } from '_app/interfaces';
import { BaseService } from '_app/interfaces/baseService.interface';
import { bpLinkModel } from '_app/models';
import { getNanoId } from '_app/utils';

export class LinkService extends BaseService {
  static _sharedInstance: LinkService = null;
  constructor() {
    super('link-service');
  }

  public static get Instance() {
    if (!LinkService._sharedInstance) {
      LinkService._sharedInstance = new LinkService();
    }
    return LinkService._sharedInstance;
  }

  public async getFlashbackLink2023(
    userId: string,
    options: { isStreamer: boolean; username: string; pulseScore?: number; redirect?: string },
  ) {
    const shareLink = await bpLinkModel.findOne({ entityId: userId, type: LINK_TYPE.FLASHBACK_2023 });
    if (shareLink) {
      return shareLink;
    }

    const meta: any = {};
    meta.title = `Bolt+ 2023 FLASHBACK | ${options.username}`;
    meta.image = 'https://cdn.boltplus.tv/flashback2023.png';
    meta.redirect = options.redirect;

    if (options?.isStreamer) {
      meta.description = `Been a BIG year on Bolt+! 🚀 I hit an epic Pulse Score of ${
        options.pulseScore || 0
      } in 2023! 💥 Found my people and purpose 🥰 #BoltFamily`;
    } else {
      meta.description = `🌟 Just had a blast revisiting my year on Bolt+! Check out my Flashback and you'll see why it's the ultimate live streaming and social hub. Come and create your own amazing moments! 🎉 #BoltFamily`;
    }

    return await bpLinkModel.create({ entityId: userId, linkId: getNanoId(), type: LINK_TYPE.FLASHBACK_2023, meta });
  }

  public async getLinkDetails(linkId: string) {
    return await bpLinkModel.findOne({ linkId });
  }
}
