import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/story/$storyId")({
  beforeLoad: ({ params, location }) => {
    if (!/\/page\//.test(location.pathname)) {
      throw redirect({
        to: "/story/$storyId/page/$pageNumber",
        params: { storyId: params.storyId, pageNumber: "1" },
      });
    }
  },
  component: () => <Outlet />,
});
