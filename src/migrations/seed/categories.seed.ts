import { CategoryModel } from '../../models/category.model';
import { SubCategoryModel } from '../../models/subCategory.model';
import { connectDatabase } from '../baseClient';
import { categoriesData, subCategoriesData } from './data/categories';

import _ = require('lodash');

// // Import into DB
const importData = async () => {
  try {
    await connectDatabase();

    await CategoryModel.deleteMany({});
    const categories = await CategoryModel.insertMany(
      categoriesData.map((item, index) => ({
        ...item,
        order: index,
        status: 'active',
        icon: 'https://cdn.boltplus.tv/assets/categories/default/icon_no.png',
        thumbnails: {
          landscape: 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_landscape.png',
          portrait: 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_portrait.png',
        },
      })),
    );
    console.log('# Added categories counts:', categories.length);

    await SubCategoryModel.deleteMany({});

    // @ts-ignore
    await SubCategoryModel.esTruncate();

    const chunks = _.chunk(subCategoriesData, 10);

    for (const chunk of chunks) {
      const subCategories = await SubCategoryModel.insertMany(
        chunk.map((item) => ({
          ...item,
          status: 'active',
          icon: 'https://cdn.boltplus.tv/assets/categories/default/icon_no.png',
          thumbnails: {
            landscape: 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_landscape.png',
            portrait: 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_portrait.png',
          },
        })),
      );
      console.log('# Added subCategories counts:', subCategories.length);
    }
    console.log('Success! You can now close this console.');

    // give some time to complete elasticsearch sync, manually exit the process
    // process.exit();
  } catch (err) {
    console.error(err);
    process.exit();
  }
};

(async () => {
  await importData();
})();
