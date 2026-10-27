/** English source text is the key; CMS translations can override any entry. */
import { arabicUI } from "./ar-ui";
import { arabicContent } from "./ar-content";
import { arabicDetails } from "./ar-details";
export const arabic: Record<string, string> = {
  ...arabicUI,
  ...arabicContent,
  ...arabicDetails,
};
