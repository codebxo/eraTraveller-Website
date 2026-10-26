import { useQuery } from "@tanstack/react-query";
import { defaultSiteContent } from "@/config/content";
import { contentService } from "@/services/content";

export function useSiteContent() {
  const query = useQuery({
    queryKey: ["site-content"],
    queryFn: contentService.published,
    staleTime: 60_000,
    retry: 1,
  });
  return {
    content: query.data ?? defaultSiteContent,
    isLoading: query.isLoading,
    error: query.error,
  };
}
