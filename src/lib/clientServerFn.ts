// Static-hosting build only (see vite.config.ts → STATIC_BUILD): there is no Node
// server to run "server functions", so each handler runs in the browser instead.
// The handlers only call the public backend API, so this is equivalent as long as
// the backend allows this site's origin (CORS).
type Handler = (ctx: { data: any }) => any;

export function createServerFn(_opts?: unknown) {
  const builder: any = {
    validator: () => builder,
    inputValidator: () => builder,
    middleware: () => builder,
    handler: (fn: Handler) => (opts?: { data?: unknown }) =>
      Promise.resolve(fn({ data: opts?.data })),
  };
  return builder;
}
