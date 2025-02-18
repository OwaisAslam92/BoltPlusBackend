export const getDugoutVideos = async (url: string) => {
  const hash = url.split('?p=')[1];
  const keys = JSON.parse(atob(hash));
  const id = keys.pl || keys.key;
  const pageLimit = 500;

  if (!id) {
    return [];
  }

  const files = await getVideos(
    [],
    `https://cdn.jwplayer.com/v2/playlists/${id}?format=json&internal=false&page_offset=1&page_limit=${pageLimit}`,
  );
  return files;
};

const getVideos = async (files: string[], url: string): Promise<string[]> => {
  const result = await fetch(url);
  const data = await result.json();
  const tempFiles = await data.playlist?.map((item: any) => ({ id: item.mediaid, uri: item.sources[0].file }));
  // only return 500 files;
  return tempFiles;
  // const newFiles = files.concat(tempFiles);
  // if (data.links.next) {
  //   return await getVideos(newFiles, data.links.next);
  // } else {
  //   return [...files, ...tempFiles];
  // }
};
