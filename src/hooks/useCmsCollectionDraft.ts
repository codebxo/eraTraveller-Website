import { useCallback, useRef, useState } from "react";
import {
  deleteCollectionDraft,
  readCollectionDraft,
  saveCollectionDraft,
  type CmsCollection,
} from "@/services/collectionDrafts";
import { toast } from "sonner";

export function useCmsCollectionDraft<T>(
  collection: CmsCollection,
  loadLiveRows: () => Promise<T[]>,
  publishRows: (rows: T[]) => Promise<void>,
) {
  const loadLiveRef = useRef(loadLiveRows);
  const publishRef = useRef(publishRows);
  const dirtyRef = useRef(false);
  loadLiveRef.current = loadLiveRows;
  publishRef.current = publishRows;
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);
  dirtyRef.current = dirty;

  const refresh = useCallback(async () => {
    if (
      dirtyRef.current &&
      !confirm("Discard unsaved collection changes and reload the saved draft?")
    )
      return;
    setLoading(true);
    try {
      const liveRows = await loadLiveRef.current();
      const savedDraft = await readCollectionDraft<T[]>(collection);
      setRows(savedDraft ?? liveRows);
      setDirty(false);
      dirtyRef.current = false;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not refresh this collection.",
      );
    } finally {
      setLoading(false);
    }
  }, [collection]);

  const changeRows = useCallback((next: T[] | ((current: T[]) => T[])) => {
    setRows(next);
    setDirty(true);
    dirtyRef.current = true;
  }, []);

  const saveDraft = useCallback(async () => {
    setSaving("draft");
    try {
      await saveCollectionDraft(collection, rows);
      setDirty(false);
      dirtyRef.current = false;
      toast.success("Draft saved. The live website has not changed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save this draft.",
      );
    } finally {
      setSaving(null);
    }
  }, [collection, rows]);

  const publish = useCallback(
    async (rowsToPublish: T[] = rows) => {
      setSaving("publish");
      try {
        await publishRef.current(rowsToPublish);
        await deleteCollectionDraft(collection);
        setRows(await loadLiveRef.current());
        setDirty(false);
        dirtyRef.current = false;
        toast.success("Changes published to the website.");
        return true;
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not publish this collection.",
        );
        return false;
      } finally {
        setSaving(null);
      }
    },
    [collection, rows],
  );

  return {
    rows,
    setRows,
    changeRows,
    loading,
    dirty,
    saving,
    refresh,
    saveDraft,
    publish,
  };
}
