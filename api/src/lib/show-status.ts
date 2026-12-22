export type ShowStatus = 'LIVE' | 'TODAY' | 'UPCOMING' | 'ENDED';

export function getShowStatus(startTime: Date, endTime: Date, now: Date = new Date()): ShowStatus {
  if (now >= startTime && now <= endTime) {
    return 'LIVE';
  }

  if (now > endTime) {
    return 'ENDED';
  }

  const isSameDay =
    startTime.getFullYear() === now.getFullYear() &&
    startTime.getMonth() === now.getMonth() &&
    startTime.getDate() === now.getDate();

  return isSameDay ? 'TODAY' : 'UPCOMING';
}