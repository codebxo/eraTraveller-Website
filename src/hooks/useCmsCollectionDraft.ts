import { useCallback, useEffect, useRef, useState } from "react";
import {
  deleteCollectionDraft,
  readCollectionDraft,
  saveCollectionDraft,
  type CmsCollection,
} from "@/services/collectionDrafts";
import { toast } from "sonner";
import { resolveMediaReferences } from "@/lib/media";
import {
  cleanupUnreferencedStorageAssets,
  findStoredAssets,
} from "@/services/storageCleanup";

export function useCmsCollectionDraft<T>(
  collection: CmsCollection,
  loadLiveRows: () => Promise<T[]>,
  publishRows: (rows: T[]) => Promise<void>,
) {
  const loadLiveRef = useRef(loadLiveRows);
  const publishRef = useRef(publishRows);
  const dirtyRef = useRef(false);
  const liveRowsRef = useRef<T[]>([]);
  const rowsRef = useRef<T[]>([]);
  loadLiveRef.current = loadLiveRows;
  publishRef.current = publishRows;
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);
  dirtyRef.current = dirty;
  useEffect(() => {
    if (!dirty) return;
    const protect = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);

  const refresh = useCallback(async () => {
    if (
      dirtyRef.current &&
      !confirm("Discard unsaved collection changes and reload the saved draft?")
    )
      return;
    setLoading(true);
    setReady(false);
    try {
      const liveRows = resolveMediaReferences(await loadLiveRef.current());
      const savedDraft = await readCollectionDraft<T[]>(collection);
      const nextRows = resolveMediaReferences(savedDraft ?? liveRows);
      liveRowsRef.current = liveRows;
      rowsRef.current = nextRows;
      setRows(nextRows);
      setReady(true);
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
    const previousRows = rowsRef.current;
    const nextRows = typeof next === "function"
      ? (next as (current: T[]) => T[])(previousRows)
      : next;
    rowsRef.current = nextRows;
    setRows(nextRows);
    const nextAssets = new Set(
      findStoredAssets(nextRows).map((asset) => `${asset.bucket}/${asset.path}`),
    );
    const removedAssets = findStoredAssets(previousRows).filter(
      (asset) => !nextAssets.has(`${asset.bucket}/${asset.path}`),
    );
    if (removedAssets.length) void cleanupUnreferencedStorageAssets(removedAssets);
    setDirty(true);
    dirtyRef.current = true;
  }, []);

  const saveDraft = useCallback(
    async (rowsToSave: T[] = rows) => {
      if (!ready) {
        toast.error("Load this collection successfully before saving.");
        return false;
      }
      setSaving("draft");
      try {
        const previousDraft = await readCollectionDraft<T[]>(collection);
        await saveCollectionDraft(collection, rowsToSave);
        if (previousDraft) {
          await cleanupUnreferencedStorageAssets([previousDraft]);
        }
        rowsRef.current = rowsToSave;
        setRows(rowsToSave);
        setDirty(false);
        dirtyRef.current = false;
        toast.success("Draft saved. The live website has not changed.");
        return true;
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not save this draft.",
        );
        return false;
      } finally {
        setSaving(null);
      }
    },
    [collection, rows, ready],
  );

  const publish = useCallback(
    async (rowsToPublish: T[] = rows) => {
      if (!ready) {
        toast.error("Load this collection successfully before publishing.");
        return false;
      }
      setSaving("publish");
      try {
        const previousDraft = await readCollectionDraft<T[]>(collection);
        const previousLive = liveRowsRef.current;
        await publishRef.current(rowsToPublish);
        await deleteCollectionDraft(collection);
        await cleanupUnreferencedStorageAssets([previousLive, previousDraft]);
        const liveRows = resolveMediaReferences(await loadLiveRef.current());
        liveRowsRef.current = liveRows;
        rowsRef.current = liveRows;
        setRows(liveRows);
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
    [collection, rows, ready],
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
