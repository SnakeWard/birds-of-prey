import { GROK_PROVIDERS, signIn } from "@/lib/auth/client";

const btn =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 font-stencil text-sm tracking-widest uppercase";

export function SignInScreen() {
  return (
    <main className="fixed inset-0 grid place-items-end bg-bg text-fg">
      <div className="mx-auto w-full max-w-md px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <p className="font-stencil text-xs tracking-widest text-brass">European theater</p>
        <h1 className="mt-3 font-stencil text-5xl leading-none tracking-wide">Birds of Prey</h1>
        <p className="mt-3 max-w-sm text-base leading-relaxed text-muted">
          Sign in to keep the book. Google holds the patrols, the hangar, and the salvage on every device.
          Opened from Grok, the book is already yours.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {GROK_PROVIDERS.map((provider) => (
            <button
              key={provider.providerId}
              type="button"
              className={
                provider.providerId === "grok-google"
                  ? `${btn} bg-brass text-bg`
                  : `${btn} border border-line bg-surface text-fg`
              }
              onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
