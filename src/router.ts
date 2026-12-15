import { createBrowserRouter } from "react-router";

import { Layout } from "@/components/layout/Layout/Layout";
import { About } from "@/pages/About/About";
import { Home } from "@/pages/Home/Home";
import { homeLoader } from "@/pages/Home/homeLoader";
import { NotFound } from "@/pages/NotFound/NotFound";
import { RouteError } from "@/pages/RouteError/RouteError";
import { Stone } from "@/pages/Stone/Stone";
import { stoneLoader } from "@/pages/Stone/stoneLoader";

export const router = createBrowserRouter([
  {
    Component: Layout,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: Home, loader: homeLoader },
          { path: "about", Component: About },
          {
            path: "admin/*",
            lazy: async () => {
              const [{ Admin }, { fetchAdminSession }] = await Promise.all([
                import("@/pages/Admin/Admin"),
                import("@/utils/api/adminSession")
              ]);

              return { Component: Admin, loader: fetchAdminSession };
            }
          },
          { path: ":id", Component: Stone, loader: stoneLoader },
          { path: "*", Component: NotFound }
        ]
      }
    ]
  }
]);
