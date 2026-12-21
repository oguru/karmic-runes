import { createBrowserRouter } from "react-router";

import { Layout } from "@/components/layout/Layout/Layout";
import { ADMIN_PAGE_PATH, ADMIN_ROUTE_ID } from "@/constants/admin";
import { DESIGN_CONTACT_PATH, DESIGN_NUMBERS_PATH } from "@/constants/design";
import { CONTACT_PATH, PRIVACY_PATH, SUPPORT_PATH, UNSUBSCRIBE_PATH } from "@/constants/site";
import { type RouteHandle } from "@/models/routes/RouteHandle";
import { About } from "@/pages/About/About";
import { Home } from "@/pages/Home/Home";
import { homeLoader } from "@/pages/Home/homeLoader";
import { NotFound } from "@/pages/NotFound/NotFound";
import { RouteError } from "@/pages/RouteError/RouteError";
import { Stone } from "@/pages/Stone/Stone";
import { stoneLoader } from "@/pages/Stone/stoneLoader";
import { Support } from "@/pages/Support/Support";

export const router = createBrowserRouter([
  {
    id: ADMIN_ROUTE_ID,
    path: ADMIN_PAGE_PATH,
    lazy: async () => {
      const [{ AdminLayout }, { AdminError }, { fetchAdminSession }] = await Promise.all([
        import("@/pages/Admin/AdminLayout"),
        import("@/pages/Admin/AdminError"),
        import("@/utils/api/adminSession")
      ]);

      return { Component: AdminLayout, ErrorBoundary: AdminError, loader: fetchAdminSession };
    },
    children: [
      {
        index: true,
        lazy: async () => {
          const [{ AdminStones }, { adminStonesLoader }] = await Promise.all([
            import("@/pages/AdminStones/AdminStones"),
            import("@/pages/AdminStones/adminStonesLoader")
          ]);

          return { Component: AdminStones, loader: adminStonesLoader };
        }
      },
      {
        path: "queue",
        lazy: async () => {
          const [{ AdminQueue }, { adminQueueLoader }] = await Promise.all([
            import("@/pages/AdminQueue/AdminQueue"),
            import("@/pages/AdminQueue/adminQueueLoader")
          ]);

          return { Component: AdminQueue, loader: adminQueueLoader };
        }
      },
      {
        path: "mail",
        lazy: async () => {
          const [{ AdminMail }, { adminMailLoader }] = await Promise.all([
            import("@/pages/AdminMail/AdminMail"),
            import("@/pages/AdminMail/adminMailLoader")
          ]);

          return { Component: AdminMail, loader: adminMailLoader };
        }
      },
      {
        path: "mail/new",
        lazy: async () => ({
          Component: (await import("@/pages/AdminMailNew/AdminMailNew")).AdminMailNew
        })
      },
      {
        path: "mail/:id",
        lazy: async () => {
          const [{ AdminMailThread }, { adminMailThreadLoader }] = await Promise.all([
            import("@/pages/AdminMailThread/AdminMailThread"),
            import("@/pages/AdminMailThread/adminMailThreadLoader")
          ]);

          return { Component: AdminMailThread, loader: adminMailThreadLoader };
        }
      },
      {
        path: "settings",
        lazy: async () => {
          const [{ AdminSettings }, { adminSettingsLoader }] = await Promise.all([
            import("@/pages/AdminSettings/AdminSettings"),
            import("@/pages/AdminSettings/adminSettingsLoader")
          ]);

          return { Component: AdminSettings, loader: adminSettingsLoader };
        }
      },
      {
        path: ":id",
        lazy: async () => {
          const [{ AdminStone }, { adminStoneLoader }] = await Promise.all([
            import("@/pages/AdminStone/AdminStone"),
            import("@/pages/AdminStone/adminStoneLoader")
          ]);

          return { Component: AdminStone, loader: adminStoneLoader };
        }
      }
    ]
  },
  {
    Component: Layout,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          {
            index: true,
            Component: Home,
            loader: homeLoader,
            handle: { headerTone: "night" } satisfies RouteHandle
          },
          { path: "about", Component: About },
          { path: SUPPORT_PATH, Component: Support },
          {
            path: PRIVACY_PATH,
            lazy: async () => ({ Component: (await import("@/pages/Privacy/Privacy")).Privacy })
          },
          {
            path: CONTACT_PATH,
            lazy: async () => ({ Component: (await import("@/pages/Contact/Contact")).Contact })
          },
          ...(import.meta.env.DEV
            ? [
                {
                  path: DESIGN_NUMBERS_PATH,
                  lazy: async () => ({
                    Component: (await import("@/pages/DesignNumbers/DesignNumbers")).DesignNumbers
                  })
                },
                {
                  path: DESIGN_CONTACT_PATH,
                  lazy: async () => ({
                    Component: (await import("@/pages/DesignContact/DesignContact")).DesignContact
                  })
                }
              ]
            : []),
          {
            path: `${UNSUBSCRIBE_PATH}/:token`,
            lazy: async () => ({
              Component: (await import("@/pages/Unsubscribe/Unsubscribe")).Unsubscribe
            })
          },
          {
            path: ":id",
            Component: Stone,
            loader: stoneLoader,
            handle: { headerTone: "night" } satisfies RouteHandle
          },
          {
            path: ":id/found",
            lazy: async () => {
              const [{ Find }, { findLoader }] = await Promise.all([
                import("@/pages/Find/Find"),
                import("@/pages/Find/findLoader")
              ]);

              return { Component: Find, loader: findLoader };
            }
          },
          { path: "*", Component: NotFound }
        ]
      }
    ]
  }
]);
