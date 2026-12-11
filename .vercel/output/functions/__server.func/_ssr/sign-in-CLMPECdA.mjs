import { b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn } from "./client-IWHfIGH2.mjs";
import { t as GROK_PROVIDERS } from "./server-CekltdG2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sign-in-CLMPECdA.js
var import_jsx_runtime = require_jsx_runtime();
var btn = "inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 font-stencil text-sm tracking-widest uppercase";
function SignInScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "fixed inset-0 grid place-items-end bg-bg text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-md px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-stencil text-xs tracking-widest text-brass",
					children: "European theater"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-stencil text-5xl leading-none tracking-wide",
					children: "Birds of Prey"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-sm text-base leading-relaxed text-muted",
					children: "Sign in to keep the book. Google holds the patrols, the hangar, and the salvage on every device. Opened from Grok, the book is already yours."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex flex-col gap-2",
					children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: provider.providerId === "grok-google" ? `${btn} bg-brass text-bg` : `${btn} border border-line bg-surface text-fg`,
						onClick: () => signIn(provider.providerId, { callbackURL: "/" }),
						children: ["Continue with ", provider.label]
					}, provider.providerId))
				})
			]
		})
	});
}
//#endregion
export { SignInScreen as t };
