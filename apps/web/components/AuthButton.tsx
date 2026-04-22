"use client";

import { usePrivy } from "@privy-io/react-auth";
import { Button, cn, type ButtonProps } from "@xade/ui";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";

const SIZE_TO_SQUARE: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 w-9 p-0",
  md: "h-11 w-11 p-0",
  lg: "h-14 w-14 p-0",
};

export function AuthButton(props: Omit<ButtonProps, "onClick" | "children"> & { label?: string }) {
  const { ready, authenticated, login, logout } = usePrivy();
  const router = useRouter();

  if (!ready) {
    const size = props.size ?? "md";
    return (
      <Button
        {...props}
        variant="ghost"
        disabled
        aria-label={props.label ?? "Sign in"}
        className={cn("rounded-full", SIZE_TO_SQUARE[size], props.className)}
      >
        <ArrowUpRight className="h-1/2 w-1/2" strokeWidth={2.25} />
      </Button>
    );
  }

  if (authenticated) {
    return (
      <Button
        {...props}
        onClick={async () => {
          await logout();
          router.push("/");
          router.refresh();
        }}
      >
        {props.label ?? "Sign out"}
      </Button>
    );
  }

  return (
    <Button
      {...props}
      onClick={() => login()}
    >
      {props.label ?? "Sign in"}
    </Button>
  );
}
