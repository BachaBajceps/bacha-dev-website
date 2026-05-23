import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const blog = await getCollection('blog');
  
  // Sort posts by publication date descending
  const sortedBlog = blog.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  return rss({
    title: 'bacha.dev | Screeps Arena Engineering Notes',
    description: 'Technical devlog for a local Screeps Arena server replica, replay compatibility checker, automation bridge, and bot tournament tooling.',
    site: context.site,
    items: sortedBlog.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      // Compute link from context site or default to domain path
      link: `/blog/${post.id}/`,
    })),
    customData: `<language>en-us</language>`,
  });
}
