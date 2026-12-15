import { createBrowserRouter } from "react-router";

import { Layout } from "@/components/layout/Layout/Layout";
import { Home } from "@/pages/Home/Home";

export const router = createBrowserRouter([
  { Component: Layout, children: [{ path: "*", Component: Home }] }
]);
