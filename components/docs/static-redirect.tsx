"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function StaticRedirect({ to }: { to: string }) {
  const router = useRouter();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const fullTarget = `${basePath}${to.endsWith("/") ? to : `${to}/`}`;

  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-full p-6 text-body-medium text-text-secondary">
      <meta httpEquiv="refresh" content={`0; url=${fullTarget}`} />
      <Link href={to} className="text-accent-500 hover:underline">
        正在进入文档…
      </Link>
    </div>
  );
}
