import { createFileRoute, redirect } from "@tanstack/react-router";

// The legacy Iquidus explorer served API docs at /info. Redirect to our
// modern /api docs page so old bookmarks and outbound links keep working.
export const Route = createFileRoute("/info")({
  beforeLoad: () => {
    throw redirect({ to: "/api" });
  },
  component: () => null,
});
