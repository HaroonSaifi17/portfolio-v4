import { getCollection } from 'astro:content';

export const tagSlug = (tag: string) =>
  tag.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export async function getTopics() {
  const articles = [
    ...(await getCollection('blog')),
    ...(await getCollection('case-studies')),
  ];
  const tags = new Map<string, { name: string; slug: string; count: number }>();
  for (const { data } of articles) {
    const unique = new Map(data.tags?.map((tag) => [tagSlug(tag), tag]));
    for (const [slug, name] of unique) {
      const entry = tags.get(slug) ?? { name, slug, count: 0 };
      if (name === name.toUpperCase()) entry.name = name;
      entry.count++;
      tags.set(slug, entry);
    }
  }
  return Array.from(tags.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}
