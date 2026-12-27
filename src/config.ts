export const Config = {
    host: process.env.API_HOST || `http://localhost:${process.env.API_PORT || 3000}`,
    port: process.env.API_PORT ? Number.parseInt(process.env.API_PORT) : 3000,
    lastfm_api_key: process.env.LASTFM_API_KEY || "",
};