import { SubCategoryModel, streamRecordModel } from '_app/models';

import { connectDatabase } from './baseClient';

(async () => {
  await connectDatabase();
  try {
    // migration script here
    const data = await streamRecordModel.aggregate([
      {
        $group: {
          _id: '$categories',
          views: {
            $sum: '$views',
          },
        },
      },
      {
        $sort: {
          views: -1,
        },
      },
    ]);

    const groupedViews = data
      ?.filter((item) => item._id?.length > 0)
      .reduce((acc, item) => {
        item._id.forEach((id: any) => {
          const idStr = id.toString();
          if (!acc[idStr]) {
            acc[idStr] = { id: idStr, views: 0 };
          }
          acc[idStr].views += item.views;
        });
        return acc;
      }, {});

    const views = Object.values(groupedViews);
    console.log('total = ', views.length);

    let progress = 1;
    for (const item of views as any) {
      console.log({ progress });
      try {
        const category = await SubCategoryModel.findById(item.id);
        const streamCount = await streamRecordModel.countDocuments({ categories: category.id });
        category.views = item.views;
        category.streams = streamCount;
        await category.save();
        console.log('name: ', category.name, 'views: ', category.views, 'streams: ', streamCount);
      } catch (error) {
        console.log('error:', item.id, error);
      }
      progress++;
    }
  } catch (error) {
    console.log(error);
  } finally {
    // process.exit();
  }
})();
