// Undian Video Terbaik: vote API + live dashboard socket, all in one "Vote" Durable Object (src/vote.js).
// Static pages (web/undian/) are served by Workers Static Assets.
export { Vote } from "./vote.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") return Response.redirect(url.origin + "/undian/", 302);
    if (url.pathname === "/undian/ws" || url.pathname.startsWith("/undian/api/")) {
      return env.VOTE.getByName("undian-video-terbaik").fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
