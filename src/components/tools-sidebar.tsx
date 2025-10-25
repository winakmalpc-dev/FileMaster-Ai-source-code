"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toolConfig } from "@/lib/config";

export function ToolsSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col space-y-2">
      {toolConfig.map((tool) => (
        <Button
          key={tool.href}
          asChild
          variant={pathname === tool.href ? "secondary" : "ghost"}
          className="justify-start"
        >
          <Link href={tool.href}>
            <tool.icon className="mr-2 h-4 w-4" />
            {tool.title}
          </Link>
        </Button>
      ))}
    </nav>
  );
}
