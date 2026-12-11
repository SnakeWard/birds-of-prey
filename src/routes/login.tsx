import { createFileRoute } from "@tanstack/react-router";
import { SignInScreen } from "@/game/sign-in";

export const Route = createFileRoute("/login")({ component: SignInScreen });
