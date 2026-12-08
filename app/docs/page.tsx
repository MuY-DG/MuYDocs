import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";

export default function DocsIndexPage() {
  redirect(`/docs/${siteConfig.defaultSlug}`);
}
