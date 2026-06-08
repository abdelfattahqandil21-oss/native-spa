import type { Page } from "../../router/router";
import template from "./home.html?raw";
export const HomePage: Page = {
  render() {
    return template;
  },
  init() {
    console.log("Home page initialized");
  },
  destroy() {
    console.log("Home page destroyed");
  },
};
