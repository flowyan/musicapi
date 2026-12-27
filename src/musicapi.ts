import { Elysia } from "elysia";
import { Config } from "./config";

type CacheEntry = {
    data: any;
    expires: number;
};

const cache = new Map<string, CacheEntry>();
const pending = new Map<string, Promise<any>>();

async function getRecentTracks(username: string, ttlMs = 20_000) {
    const key = `recent:${username}`;
    const now = Date.now();

    const hit = cache.get(key);
    if (hit && hit.expires > now) return hit.data;
    if (pending.has(key)) return pending.get(key);

    const promise = (async () => {
        // docs https://www.last.fm/api/show/user.getRecentTracks
        const url = new URL("http://ws.audioscrobbler.com/2.0/");
        url.searchParams.set("method", "user.getRecentTracks");
        url.searchParams.set("api_key", Config.lastfm_api_key);
        url.searchParams.set("user", username);
        url.searchParams.set("limit", "1");
        url.searchParams.set("format", "json");

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Last.fm error: ${res.status}`);

        const data = await res.json();

        cache.set(key, {
            data,
            expires: now + ttlMs,
        });

        return data;
    })();

    pending.set(key, promise);

    try { return await promise; }
    finally { pending.delete(key); }
}

export const musicApiRoute = new Elysia({ prefix: "/lastfm" })
    .get("/", () => getRecentTracks("flowyan"))
    .get("/chutoy", () => getRecentTracks("chutoyjohn"));