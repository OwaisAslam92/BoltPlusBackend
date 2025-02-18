import { ADMIN_PANEL_GROUP, ADMIN_PANEL_PERMISSION_SLUG, PERMISSION_TYPE } from '_app/enums';

type ROLE_TYPE = {
  name: string;
  description: string;
  slug: ADMIN_PANEL_PERMISSION_SLUG;
  group: ADMIN_PANEL_GROUP;
  type: PERMISSION_TYPE;
};

export const data: ROLE_TYPE[] = [
  {
    name: 'Dashboard',
    description: 'Permission to access the admin dashboard',
    slug: ADMIN_PANEL_PERMISSION_SLUG.DASHBOARD,
    group: ADMIN_PANEL_GROUP.COMMON,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Top Creators',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.TOP_CREATORS,
    group: ADMIN_PANEL_GROUP.ANALYTICS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Campaigns',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.CAMPAIGNS,
    group: ADMIN_PANEL_GROUP.ANALYTICS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Users',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.USERS,
    group: ADMIN_PANEL_GROUP.OVERVIEW,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Reports',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.REPORTS,
    group: ADMIN_PANEL_GROUP.OVERVIEW,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Feeds',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.FEEDS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Channels',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.CHANNELS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Radio Stations',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.RADIO,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Tags',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.TAGS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'EPGS',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.EPGS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Gifts',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.GIFTS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'NFT',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.NFT,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Advertisement',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.ADVERTISEMENTS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Marketing Carousels',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.MARTKETING_CAROUSEL,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Crypto Tokens',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.CRYPTO_TOKENS,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Blog',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.BLOG,
    group: ADMIN_PANEL_GROUP.CONTENTS,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'CDN Management',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.CDN,
    group: ADMIN_PANEL_GROUP.ADMIN,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Admin Users',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.ADMIN_USER,
    group: ADMIN_PANEL_GROUP.ADMIN,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Api Keys',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.API_KEY,
    group: ADMIN_PANEL_GROUP.ADMIN,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Roles',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.ROLE,
    group: ADMIN_PANEL_GROUP.ADMIN,
    type: PERMISSION_TYPE.ADMIN,
  },
  {
    name: 'Permissions',
    description: '',
    slug: ADMIN_PANEL_PERMISSION_SLUG.PERMISSION,
    group: ADMIN_PANEL_GROUP.ADMIN,
    type: PERMISSION_TYPE.ADMIN,
  },
];
