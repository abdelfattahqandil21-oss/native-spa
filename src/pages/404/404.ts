import type { Page } from "../../router/router";
import template from "./404.html?raw";

export const NotFoundPage: Page = {
  render() {
    return template;
  },
  init() {
    console.log("404 page initialized");
  },
  destroy() {
    console.log("404 page destroyed");
  },
};
