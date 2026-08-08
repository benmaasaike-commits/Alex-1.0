import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/blue-skies")({
  component: () => <Outlet />,
});
