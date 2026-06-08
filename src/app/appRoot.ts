import { Page } from "../router/router";

export const AppRoot: Page = {
  render() {
    return `
    <div class="min-h-screen flex flex-col bg-linear-to-br from-[#0f0a05] via-[#1a120a] to-[#0b0704] text-amber-50">

      <nav class="sticky top-0 z-50 flex items-center justify-between px-6 py-4 
                  bg-black/40 backdrop-blur-md border-b border-amber-900/30
                  shadow-[0_0_25px_rgba(255,191,0,0.08)]">

        <div class="text-amber-400 font-bold tracking-widest text-lg animate-pulse">
          NATIVE SPA
        </div>

        <div class="flex gap-6 text-sm">
          <a href="/" data-route 
             class="hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
            Home
            <span class="absolute left-0 -bottom-1 w-0 h-px bg-amber-400 group-hover:w-full transition-all duration-300"></span>
          </a>

          <a href="/product" data-route 
             class="hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
            Product
            <span class="absolute left-0 -bottom-1 w-0 h-px bg-amber-400 group-hover:w-full transition-all duration-300"></span>
          </a>

          <a href="/cart" data-route 
             class="hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
            Cart
            <span class="absolute left-0 -bottom-1 w-0 h-px bg-amber-400 group-hover:w-full transition-all duration-300"></span>
          </a>

          <a href="/checkout" data-route 
             class="hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
            Checkout
            <span class="absolute left-0 -bottom-1 w-0 h-px bg-amber-400 group-hover:w-full transition-all duration-300"></span>
          </a>
        </div>
      </nav>

      <main id="router-view"
            class="flex-1 p-6 
                   bg-linear-to-b from-transparent to-black/40
                   animate-[fadeIn_0.4s_ease-in-out]">
      </main>

    </div>
  `;
  },
  init() {
    console.log("App root initialized");
  },
  destroy() {
    console.log("App root destroyed");
  },
};
