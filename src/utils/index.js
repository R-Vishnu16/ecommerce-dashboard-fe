export const createPageUrl = (path) => {
  if (path === 'Dashboard') return '/';
  return `/${path.toLowerCase()}`;
};
