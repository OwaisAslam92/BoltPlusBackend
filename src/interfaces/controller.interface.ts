import * as Logger from 'bunyan';
import { Router } from 'express';

import {
  AdvertisementService,
  AnalyticsService,
  AntmediaService,
  ApiTokenService,
  AuthenticationService,
  AwsService,
  BinanceService,
  BlogService,
  BloombergService,
  BoltpayService,
  CDNService,
  CampaignService,
  CarouselService,
  CategoryService,
  ChannelService,
  CoingeckoService,
  CovalentService,
  CurrencyService,
  ElasticService,
  EpgService,
  FeedService,
  FirebaseService,
  GiftService,
  IGDBService,
  JobService,
  KucoinService,
  LinkService,
  LiveStreamService,
  MFAService,
  MailerLiteService,
  MessageService,
  MintService,
  NewsService,
  NftProfileService,
  NftService,
  NotificationService,
  OpenseaService,
  PermissionService,
  PollService,
  RadioStationService,
  RedisService,
  ReportService,
  RoleService,
  ScrapingService,
  SearchService,
  SlackService,
  SubscribeService,
  TagService,
  TokenService,
  TrackService,
  TrendingService,
  TwitterService,
  UnsubscribeService,
  UserService,
  UserTrackService,
  WhitelistTokenService,
  WithdrawService,
  XmlService,
  ZilliqaService,
} from '_app/services';
import { GeoIpService } from '_app/services/geoip.service';
import { StripeService } from '_app/services/stripe.service';

/**
 * Base controller that handles abstracted logic common to all controllers in the application
 */
abstract class Controller {
  /**
   * Express Router object
   */
  public router: Router;
  public subPath: string;
  protected path: string;
  protected _redisService: RedisService;
  protected _twitterService: TwitterService;
  protected _authenticationService: AuthenticationService;
  protected _userService: UserService;
  protected _analyticsService: AnalyticsService;
  protected _firebaseService: FirebaseService;
  protected _campaignService: CampaignService;
  protected _awsService: AwsService;
  protected _newsService: NewsService;
  protected _channelService: ChannelService;
  protected _giftService: GiftService;
  protected _currencyService: CurrencyService;
  protected _binanceService: BinanceService;
  protected _nftProfileService: NftProfileService;
  protected _messageService: MessageService;
  protected _feedService: FeedService;
  protected _advertisementService: AdvertisementService;
  protected _categoryService: CategoryService;
  protected _epgService: EpgService;
  protected _radioStationService: RadioStationService;
  protected _tagService: TagService;
  protected _userTrackService: UserTrackService;
  protected _tokenService: TokenService;
  protected _carouselService: CarouselService;
  protected _subscribeService: SubscribeService;
  protected _srcapingService: ScrapingService;
  protected _antmediaService: AntmediaService;
  protected _openseaService: OpenseaService;
  protected _covalentService: CovalentService;
  protected _nftService: NftService;
  protected _coingeckoService: CoingeckoService;
  protected _zilliqaService: ZilliqaService;
  protected _searchService: SearchService;
  protected _slackService: SlackService;
  protected _whitelistTokenService: WhitelistTokenService;
  protected _boltpayService: BoltpayService;
  protected _blogService: BlogService;
  protected _mintService: MintService;
  protected _unsubscribeService: UnsubscribeService;
  protected _reportService: ReportService;
  protected _trackService: TrackService;
  protected _stripeService: StripeService;
  protected _notificationService: NotificationService;
  protected _mfaService: MFAService;
  protected _withdrawService: WithdrawService;
  protected _mailerLiteService: MailerLiteService;
  protected _apiTokenService: ApiTokenService;
  protected _cdnService: CDNService;
  protected _jobService: JobService;
  protected _geoIpService: GeoIpService;
  protected _permissionService = PermissionService.Instance;
  protected _roleService = RoleService.Instance;
  protected _kucoinService = KucoinService.Instance;
  protected _pollService = PollService.Instance;
  protected _liveStreamService = LiveStreamService.Instance;
  protected _linkService = LinkService.Instance;
  protected _igdbService = IGDBService.Instance;
  protected _trendingService = TrendingService.Instance;
  protected _xmlService = XmlService.Instance;
  protected _bloombergService = BloombergService.Instance;
  protected _elasticService = ElasticService.Instance;

  /**
   * The controller constructor is responsible for setting up the router and initialising the routes to the the
   * implementing controller
   * @constructor
   */
  protected constructor(path: string, protected logger: Logger) {
    this.router = Router();
    this.path = path;

    this._redisService = RedisService.getInstance();
    this._twitterService = TwitterService.getInstance();
    this._authenticationService = AuthenticationService.getInstance();
    this._userService = UserService.getInstance();
    this._analyticsService = AnalyticsService.getInstance();
    this._firebaseService = FirebaseService.getInstance();
    this._campaignService = CampaignService.getInstance();
    this._awsService = AwsService.getInstance();
    this._newsService = NewsService.getInstance();
    this._channelService = ChannelService.getInstance();
    this._giftService = GiftService.getInstance();
    this._currencyService = CurrencyService.getInstance();
    this._binanceService = BinanceService.getInstance();
    this._nftProfileService = NftProfileService.getInstance();
    this._messageService = MessageService.getInstance();
    this._feedService = FeedService.getInstance();
    this._advertisementService = AdvertisementService.getInstance();
    this._categoryService = CategoryService.getInstance();
    this._epgService = EpgService.getInstance();
    this._radioStationService = RadioStationService.getInstance();
    this._tagService = TagService.getInstance();
    this._userTrackService = UserTrackService.getInstance();
    this._tokenService = TokenService.getInstance();
    this._carouselService = CarouselService.getInstance();
    this._subscribeService = SubscribeService.getInstance();
    this._srcapingService = ScrapingService.getInstance();
    this._antmediaService = AntmediaService.getInstance();
    this._openseaService = OpenseaService.getInstance();
    this._covalentService = CovalentService.getInstance();
    this._nftService = NftService.getInstance();
    this._coingeckoService = CoingeckoService.getInstance();
    this._zilliqaService = ZilliqaService.getInstance();
    this._searchService = SearchService.getInstance();
    this._slackService = SlackService.getInstance();
    this._whitelistTokenService = WhitelistTokenService.getInstance();
    this._boltpayService = BoltpayService.getInstance();
    this._blogService = BlogService.getInstance();
    this._mintService = MintService.getInstance();
    this._unsubscribeService = UnsubscribeService.getInstance();
    this._reportService = ReportService.getInstance();
    this._trackService = TrackService.getInstance();
    this._stripeService = StripeService.getInstance();
    this._notificationService = NotificationService.getInstance();
    this._mfaService = MFAService.getInstance();
    this._withdrawService = WithdrawService.getInstance();
    this._mailerLiteService = MailerLiteService.getInstance();
    this._apiTokenService = ApiTokenService.getInstance();
    this._cdnService = CDNService.getInstance();
    this._jobService = JobService.getInstance();
    this._geoIpService = GeoIpService.getInstance();
  }

  /**
   * Get the router object for the controller
   */
  public getRoutes(): Router {
    this.logger.debug('Retrieving routes for controller');
    return this.router;
  }
}

export { Controller };
