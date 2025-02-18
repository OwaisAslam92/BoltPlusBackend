import { LoggerFactory } from '_app/factories';

import { CategoryController } from './category.controller';
import { CollectionController } from './collection.controller';
import { SubCategoryController } from './subCategory.controller';

export const categoryControllers = (logger: LoggerFactory) => {
  return [new CategoryController(logger), new SubCategoryController(logger), new CollectionController(logger)];
};
