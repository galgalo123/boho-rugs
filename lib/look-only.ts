/** Vercel and Netlify keep no files, so a site there without a database can only be looked at. */
export const hostKeepsNoFiles = () => Boolean(process.env.LOOK_ONLY || process.env.VERCEL || process.env.NETLIFY);

/**
 * A copy people can look at but not change: no storage, no admin, no checkout. LOOK_ONLY=1 shows it on a computer.
 * next.config.ts settles LOOK_ONLY while the site is being built, because not every host says who it is afterwards.
 */
export const isLookOnly = () => !process.env.DATABASE_URL && hostKeepsNoFiles();
