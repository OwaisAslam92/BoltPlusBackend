export const calculatePulseScore = (views: number = 0, liveChats: number = 0) => {
  if (!liveChats) {
    return 0;
  }
  const ratio = liveChats / views;
  const ratioPlusOne = ratio + 1;
  const logValue = Math.log10(ratioPlusOne);
  const multipliedLog = 50 * logValue;
  const pulseScore = Math.min(100, multipliedLog);
  return Math.round(pulseScore);
};
