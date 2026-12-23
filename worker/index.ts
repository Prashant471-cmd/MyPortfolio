import vinextHandler from "vinext/server/fetch-handler";
import { publishDueScheduledContent } from "../src/lib/scheduled-publish";

const worker = {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return vinextHandler.fetch(request, env, ctx);
  },
  scheduled(_event: ScheduledEvent, _env: Env, ctx: ExecutionContext): void {
    ctx.waitUntil(
      publishDueScheduledContent("system:cloudflare-cron").then((result) => {
        if (result.publishedPages > 0 || result.publishedCaseStudies > 0) {
          console.log(JSON.stringify({ event: "scheduled_publish", ...result }));
        }
      })
    );
  },
};

export default worker;
