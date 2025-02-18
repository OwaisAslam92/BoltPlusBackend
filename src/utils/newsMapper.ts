import { News } from '_app/interfaces/news.interface';

const DECRYPT = 'Decrypt';

export const mapDecryptNews = ({ id, date, link, title, custom_fields }: any): News => ({
  id: id as string,
  date: date as string,
  link: link as string,
  title: title.rendered as string,
  image: custom_fields.featured_image_url as string,
  description: custom_fields.yoast.metadesc as string,
  source: DECRYPT,
});
