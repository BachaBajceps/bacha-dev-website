export function getReadingTime(body: string = '') {
  const wordsPerMinute = 200;
  const cleanBody = body.replace(/<\/?[^>]+(>|$)/g, ''); // strip HTML tag fallback
  const words = cleanBody.trim().split(/\s+/).filter(word => word.length > 0).length;
  const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
  return `${minutes} min${minutes > 1 ? 's' : ''} read`;
}
