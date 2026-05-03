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

type AuthButtonProps = Omit<ButtonProps, "onClick" | "children"> & {
  label?: string;
  /** Render as a compact square arrow-icon pill instead of a text button. */
  iconOnly?: boolean;
};

export function AuthButton({ iconOnly, ...props }: AuthButtonProps) {
  const { ready, authenticated, login, logout } = usePrivy();
  const router = useRouter();

  const size = props.size ?? "md";

  const iconClass = cn(
    "rounded-full border-brut border-ink-900 border-2 bg-cta text-cta-ink shadow-brut-sm",
    SIZE_TO_SQUARE[size],
    props.className,
  );

  if (!ready) {
    return (
      <Button
        {...props}
        variant="ghost"
        disabled
        aria-label={props.label ?? "Sign in"}
        className={cn(
          "rounded-full border-brut border-ink-900 disabled:opacity-100 border-2",
          SIZE_TO_SQUARE[size],
          props.className,
        )}
      >
        <ArrowUpRight className="h-1/2 w-1/2" strokeWidth={2.25} />
      </Button>
    );
  }

  if (authenticated) {
    if (iconOnly) {
      return (
        <Button
          {...props}
          variant="ghost"
          aria-label={props.label ?? "Sign out"}
          className={iconClass}
          onClick={async () => {
            await logout();
            router.push("/");
            router.refresh();
          }}
        >
          <ArrowUpRight className="h-1/2 w-1/2 rotate-180" strokeWidth={2.25} />
        </Button>
      );
    }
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

  if (iconOnly) {
    return (
      <Button
        {...props}
        variant="ghost"
        aria-label={props.label ?? "Sign in"}
        className={iconClass}
        onClick={() => login()}
      >
        <ArrowUpRight className="h-1/2 w-1/2" strokeWidth={2.25} />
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
