import { Globe, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CmsCollectionActions({
  dirty,
  saving,
  onSaveDraft,
  onPublish,
}: {
  dirty: boolean;
  saving: "draft" | "publish" | null;
  onSaveDraft: () => void;
  onPublish: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
      <span className="text-xs text-muted-foreground">
        {dirty ? "Unsaved changes" : "Draft is up to date"}
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={saving !== null || !dirty}
          onClick={onSaveDraft}
        >
          {saving === "draft" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save draft
        </Button>
        <Button
          size="sm"
          disabled={saving !== null}
          onClick={onPublish}
        >
          {saving === "publish" ? <Loader2 className="size-4 animate-spin" /> : <Globe className="size-4" />}
          Publish
        </Button>
      </div>
    </div>
  );
}
