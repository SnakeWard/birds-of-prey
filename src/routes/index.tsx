import { createFileRoute } from "@tanstack/react-router";
import { SignInGate } from "@/lib/auth/gates";
import { BirdsOfPrey } from "@/game/BirdsOfPrey";
import { SignInScreen } from "@/game/sign-in";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <div className="fixed inset-0 bg-bg">
      <SignInGate fallback={<SignInScreen />}>
        <BirdsOfPrey />
      </SignInGate>
    </div>
  );
}
