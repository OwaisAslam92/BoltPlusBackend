import { extractHashtagsWithIndices } from '@draft-js-plugins/hashtag';
import { ContentState, convertFromRaw } from 'draft-js';
import * as _ from 'lodash';

export const getDraftObjects = (draftContent: string = '') => {
  try {
    const content = convertFromRaw(JSON.parse(draftContent));
    // mentions objcts
    const mentions = _.uniq(
      Object.values(
        content
          .getAllEntities()
          .map((entity) => entity.getData())
          ?.toObject(),
      )
        ?.map((item) => item?.mention?.username)
        .filter((item) => !!item),
    );

    // tags object
    const tags = _.uniq(extractHashtagsWithIndices(draftContent)?.map((item) => item.hashtag));

    return { mentions, tags };
  } catch (error) {
    return { mentions: [], tags: [] };
  }
};
