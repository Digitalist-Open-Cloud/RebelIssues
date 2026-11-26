import { assertEquals } from "jsr:@std/assert@1";

const window = {};
const src = Deno.readTextFileSync(new URL("../../javascripts/reportIssue.js", import.meta.url));
new Function("window", src)(window);
const { pluginForPage, buildIssueUrl, cleanError, recordError, errors } = window.RebelIssues;

const funnels = { name: "RebelFunnels", version: "1.0.0", issues: "https://github.com/Digitalist-Open-Cloud/RebelFunnels/issues" };
const paths = { name: "RebelPaths", version: "2.0.0", issues: "https://github.com/Digitalist-Open-Cloud/RebelPaths/issues" };

Deno.test("the plugin is found from the category of the page", () => {
  assertEquals(pluginForPage([funnels, paths], "RebelPaths_Paths", "CoreHome"), paths);
});

Deno.test("the plugin is found from the module when the category is not one", () => {
  assertEquals(pluginForPage([funnels, paths], "General_Visitors", "RebelFunnels"), funnels);
});

Deno.test("no plugin is found on other pages", () => {
  assertEquals(pluginForPage([funnels, paths], "General_Visitors", "CoreHome"), null);
  assertEquals(pluginForPage([funnels, paths], "", ""), null);
});

Deno.test("a bug carries its title, the answers that were given and the facts", () => {
  const url = new URL(buildIssueUrl(funnels, "bug", " Funnels › Checkout: wrong ", [
    ["What did you do?", "Opened it."],
    ["What happened?", "  "],
    ["What did you expect?", "Numbers."],
  ], [["Plugin", "RebelFunnels 1.0.0"]]));
  assertEquals(url.origin + url.pathname, "https://github.com/Digitalist-Open-Cloud/RebelFunnels/issues/new");
  assertEquals(url.searchParams.get("title"), "Funnels › Checkout: wrong");
  assertEquals(
    url.searchParams.get("body"),
    "### What did you do?\nOpened it.\n\n### What did you expect?\nNumbers.\n\n---\nPlugin: RebelFunnels 1.0.0",
  );
  assertEquals(url.searchParams.get("labels"), "from-matomo,bug");
});

Deno.test("a wish is labelled as an enhancement", () => {
  const url = new URL(buildIssueUrl(funnels, "wish", "t", [["What would you like?", "More."]], []));
  assertEquals(url.searchParams.get("labels"), "from-matomo,enhancement");
  assertEquals(url.searchParams.get("body"), "### What would you like?\nMore.");
});

Deno.test("a long body is cut so that GitHub accepts the address", () => {
  const url = new URL(buildIssueUrl(funnels, "bug", "t", [["x", "x".repeat(20000)]], []));
  assertEquals(url.searchParams.get("body").length, 6000);
});

Deno.test("secrets in error messages are blanked out and long messages cut", () => {
  assertEquals(
    cleanError("GET index.php?module=API&token_auth=abc123&force_api_session=1 failed"),
    "GET index.php?module=API&token_auth=…&force_api_session=… failed",
  );
  assertEquals(cleanError("x".repeat(1000)).length, 300);
});

Deno.test("only the latest ten errors are kept", () => {
  for (let i = 1; i <= 12; i++) {
    recordError("error " + i, "t");
  }
  assertEquals(errors.length, 10);
  assertEquals(errors[0], "t  error 3");
  assertEquals(errors[9], "t  error 12");
});
