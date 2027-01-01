export function websiteProject(data) {
  const site = data.channels?.website;
  if (data.schemaVersion !== 2 || data.excludeFromPortfolio || site?.enabled !== true ||
      data.publication?.privacy !== 'public' || data.publication.displayPermission !== true) return null;
  const { title, summary, category, description } = site;
  const slug = data.project?.key;
  if (![title, summary, category, slug].every(s => typeof s === 'string' && s.trim()) ||
      ![data.services, data.technologies].every(list => Array.isArray(list) && list.length && list.every(x => typeof x === 'string'))) {
    throw new Error('Incomplete approved website metadata');
  }
  return { title, summary, category, description, slug, services: data.services, techs: data.technologies,
    features: data.features, websiteUrl: data.links?.website, demoUrl: data.links?.demo, repoUrl: data.links?.repository };
}

export function checkProjectCount(previous, current) {
  if (!previous || !current || current < previous) throw new Error('Portfolio coverage decreased: ' + previous + ' -> ' + current);
}
