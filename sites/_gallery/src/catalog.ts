export const REPO_URL = 'https://github.com/luissalve/web-showcase';
export const AUTHOR_URL = 'https://github.com/luissalve';

export type SiteMeta = {
  slug: string;
  name: string;
  tagline: string;
  industry: string;
  summary: string;
  order: number;
  style: string[];
  palette: string[];
  fonts: string[];
  stack: string[];
  reactBits: string[];
  highlights: string[];
  credits: { template: { name: string; by: string; url: string } };
};

export type SiteEntry = SiteMeta & {
  href: string;
  sourceUrl: string;
  poster: string | null;
};

const metaModules = import.meta.glob<SiteMeta>('../../*/site.json', { eager: true, import: 'default' });
const posterModules = import.meta.glob<string>('../../*/poster.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
});

function slugFromPath(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 2] ?? '';
}

export const sites: readonly SiteEntry[] = Object.entries(metaModules)
  .map(([path, meta]) => {
    const slug = slugFromPath(path);
    return {
      ...meta,
      href: `./${slug}/`,
      sourceUrl: `${REPO_URL}/tree/main/sites/${slug}`,
      poster: posterModules[`../../${slug}/poster.jpg`] ?? null,
    };
  })
  .sort((a, b) => a.order - b.order);

export const industries: readonly string[] = [...new Set(sites.map((site) => site.industry.split('·')[0]?.trim() ?? ''))];
