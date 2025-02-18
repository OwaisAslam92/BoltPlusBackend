import { CategoryModel, PartnerModel, SubCategoryModel } from '_app/models';

import { connectDatabase } from '../baseClient';
import { partnerData } from './data/partners';

// // Import into DB
const importData = async () => {
  try {
    await connectDatabase();

    await PartnerModel.deleteMany({});
    const partners = await PartnerModel.insertMany(
      partnerData.map((item, index) => ({
        ...item,
      })),
    );
    console.log('# Added partners counts:', partners.length);

    console.log('# Updating main categories');
    await CategoryModel.updateMany({}, { partner: partnerData?.find((item) => item.slug === 'boltplus')?._id });
    await CategoryModel.updateMany(
      { slug: 'bloomberg' },
      { partner: partnerData?.find((item) => item.slug === 'bloomberg')?._id },
    );

    console.log('# Updating sub categories');
    await SubCategoryModel.updateMany({}, { partner: partnerData?.find((item) => item.slug === 'boltplus')?._id });

    console.log('Success! You can now close this console.');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit();
  }
};

(async () => {
  await importData();
})();
