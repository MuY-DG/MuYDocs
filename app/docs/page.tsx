import { siteConfig } from "@/config/site";
import { StaticRedirect } from "@/components/docs/static-redirect";

export default function DocsIndexPage() {
  return <StaticRedirect to={`/docs/${siteConfig.defaultSlug}`} />;
}
