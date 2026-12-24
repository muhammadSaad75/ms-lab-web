import { onRequest as __api_shop___path___js_onRequest } from "/Users/saad/Documents/MSLAB/ms-lab-web/functions/api/shop/[[path]].js"
import { onRequest as __lib_shop_api_js_onRequest } from "/Users/saad/Documents/MSLAB/ms-lab-web/functions/lib/shop-api.js"

export const routes = [
    {
      routePath: "/api/shop/:path*",
      mountPath: "/api/shop",
      method: "",
      middlewares: [],
      modules: [__api_shop___path___js_onRequest],
    },
  {
      routePath: "/lib/shop-api",
      mountPath: "/lib",
      method: "",
      middlewares: [],
      modules: [__lib_shop_api_js_onRequest],
    },
  ]