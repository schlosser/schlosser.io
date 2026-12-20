import { posts, redirects } from "../lib/site";
export const GET = async () =>
  new Response(JSON.stringify(redirects(await posts())));
