import { AppRoot } from "./app/appRoot";
import { handleRoute } from "./router/router";
import { initNavigation } from "./navigation/initnavigation";

const root = document.getElementById("app") as HTMLElement;

function bootstrap() {
  // 1. render shell
  root.innerHTML = AppRoot.render();

  // 2. start router
  handleRoute();

  // 3. enable navigation
  initNavigation();
}

bootstrap();