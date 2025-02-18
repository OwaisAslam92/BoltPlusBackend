import axios from 'axios';
import * as firebase from 'firebase-admin';

import { BOLT_APPS, FIREBASE_CONFIG } from '_app/config';

const app = firebase.initializeApp({
  credential: firebase.credential.cert(<firebase.ServiceAccount>FIREBASE_CONFIG.ACCOUNT),
  databaseURL: FIREBASE_CONFIG.FIREBASE_DB_BOLT_PLUS,
});

export class FirebaseService {
  static _sharedInstance: FirebaseService = null;

  static getInstance() {
    if (!FirebaseService._sharedInstance) {
      FirebaseService._sharedInstance = new FirebaseService();
    }
    return FirebaseService._sharedInstance;
  }

  public async getNewsShareLink(newsLink: string): Promise<string> {
    try {
      return await this.getBoltXDynamicNewsShareLink(newsLink);
    } catch (error) {
      return error;
    }
  }

  private getBoltXDynamicNewsShareLink = async (link: string): Promise<string> => {
    const { data }: any = await axios.post(FIREBASE_CONFIG.FIREBASE_DYNAMIC_BASE_URL, {
      dynamicLinkInfo: {
        domainUriPrefix: BOLT_APPS.BOLT_X.DYNAMIC_BASE_LINK,
        link,
        androidInfo: {
          androidPackageName: BOLT_APPS.BOLT_X.ANDROID_BUNDLE_ID,
          androidFallbackLink: BOLT_APPS.BOLT_X.ANDROID_STORE_LINK,
        },
        iosInfo: {
          iosBundleId: BOLT_APPS.BOLT_X.IOS_BUNDLE_ID,
          iosFallbackLink: BOLT_APPS.BOLT_X.IOS_STORE_URL,
        },
      },
    });
    return data.shortLink;
  };

  public getUserCounts = async (): Promise<any> => {
    return new Promise((resolve, reject) => {
      firebase
        .database()
        .ref('users')
        .limitToFirst(1)
        .once(
          'value',
          (data) => resolve(Object.keys(data.val()).map((key) => ({ key, ...data.val()[key] }))),
          (error) => reject(error),
        );
    });
  };

  public getAnalyticsCollection = async () => {
    return new Promise((resolve, reject) => {
      firebase
        .firestore(app)
        .collection('analytics')
        .doc('impressions')
        .collection('live_tv')
        .doc('00055BIElIXd11ovmTyS')
        // .limit(10)
        .get()
        .then((snap) => resolve(snap.data()));
    });
  };

  public getList = async (path: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      firebase
        .database()
        .ref(path)
        .once(
          'value',
          (data) => resolve(data.val()),
          (error) => reject(error),
        );
    });
  };
}
