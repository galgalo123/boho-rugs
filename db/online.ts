import postgres from "postgres";

/** Supabase, always over an encrypted connection. Its connection pooler does not support prepared statements. */
export const openOnline = (url: string, options: { max?: number } = {}) => postgres(url, { ...options, prepare: false, ssl: "require" });
