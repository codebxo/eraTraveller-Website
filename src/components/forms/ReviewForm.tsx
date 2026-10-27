import { useLanguage } from "@/i18n/LanguageProvider";
import { Star, Upload, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadRules } from "@/config/site";
import { reviewsService } from "@/services/api";
import { supabase } from "@/lib/supabase";
import { cleanupUnreferencedStorageAssets } from "@/services/storageCleanup";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(160),
  phone: z.string().trim().max(24).optional(),
  packageName: z
    .string()
    .trim()
    .min(2, "Which package did you travel with?")
    .max(120),
  destination: z.string().trim().min(2, "Please enter the destination").max(80),
  text: z.string().trim().min(10, "Please write at least a sentence").max(1000),
  travelDate: z.string().min(1, "Please select your travel date"),
});

export function ReviewForm() {
  const { t } = useLanguage();

  const [v, setV] = useState({
    name: "",
    email: "",
    phone: "",
    packageName: "",
    destination: "",
    text: "",
    travelDate: "",
  });
  const [rating, setRating] = useState(5);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const onProfilePhoto = (file: File | undefined) => {
    if (!file) return;
    if (!uploadRules.acceptedTypes.includes(file.type)) {
      toast.error(t("Only JPG, PNG, WebP or AVIF images are allowed."));
      return;
    }
    if (file.size > uploadRules.maxSizeMB * 1024 * 1024) {
      toast.error(
        t(`Profile photo must be under ${uploadRules.maxSizeMB} MB.`),
      );
      return;
    }
    setProfilePhoto(file);
  };

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const parsed = schema.safeParse(v);
        if (!parsed.success) {
          toast.error(
            t(parsed.error.issues[0]?.message ?? "Please check the form."),
          );
          return;
        }

        setBusy(true);
        let uploadedProfilePhoto: string | undefined;
        try {
          if (profilePhoto && supabase) {
            const ext =
              profilePhoto.name.split(".").pop()?.toLowerCase() || "jpg";
            const path = `${crypto.randomUUID()}.${ext}`;
            const { error: uploadError } = await supabase.storage
              .from("review-photos")
              .upload(path, profilePhoto, {
                upsert: false,
                contentType: profilePhoto.type,
              });
            if (uploadError) throw uploadError;
            uploadedProfilePhoto = supabase.storage
              .from("review-photos")
              .getPublicUrl(path).data.publicUrl;
          }

          await reviewsService.submit({
            ...v,
            rating,
            ...(uploadedProfilePhoto
              ? { profilePhoto: uploadedProfilePhoto }
              : {}),
          });

          toast.success(
            t(
              "Thank you! Your review is pending approval before it appears publicly.",
            ),
          );
          setV({
            name: "",
            email: "",
            phone: "",
            packageName: "",
            destination: "",
            text: "",
            travelDate: "",
          });
          setProfilePhoto(null);
          setRating(5);
        } catch (error: any) {
          if (uploadedProfilePhoto) {
            await cleanupUnreferencedStorageAssets([uploadedProfilePhoto]);
          }
          toast.error(
            t(error?.message || "Unable to submit review. Please try again."),
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="rv-name">{t("Customer name")}</Label>
          <Input
            id="rv-name"
            value={v.name}
            onChange={set("name")}
            maxLength={80}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rv-email">{t("Email")}</Label>
          <Input
            id="rv-email"
            type="email"
            value={v.email}
            onChange={set("email")}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rv-phone">{t("Phone")}</Label>
          <Input
            id="rv-phone"
            type="tel"
            value={v.phone}
            onChange={set("phone")}
            maxLength={24}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rv-package">{t("Tour package")}</Label>
          <Input
            id="rv-package"
            value={v.packageName}
            onChange={set("packageName")}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rv-destination">{t("Destination")}</Label>
          <Input
            id="rv-destination"
            value={v.destination}
            onChange={set("destination")}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rv-date">{t("Travel date")}</Label>
          <Input
            id="rv-date"
            type="date"
            value={v.travelDate}
            onChange={set("travelDate")}
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label>{t("Rating")}</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={t(`${n} star${n > 1 ? "s" : ""}`)}
              onClick={() => setRating(n)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "size-7",
                  n <= rating
                    ? "fill-accent text-accent"
                    : "text-muted-foreground/40",
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="rv-text">{t("Review")}</Label>
        <Textarea
          id="rv-text"
          rows={5}
          maxLength={1000}
          value={v.text}
          onChange={set("text")}
          required
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="rv-profile-photo">{t("Profile photo")}</Label>
        <p className="text-xs text-muted-foreground">
          {t(
            "Upload one profile photo only. This photo will appear beside your name on your review.",
          )}
        </p>
        <label
          htmlFor="rv-profile-photo"
          className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/50 px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-accent hover:text-accent"
        >
          <Upload className="size-4" />
          {t(
            profilePhoto
              ? "Change profile photo"
              : `Choose profile photo — JPG, PNG, WebP or AVIF, max ${uploadRules.maxSizeMB} MB`,
          )}
        </label>
        <input
          id="rv-profile-photo"
          type="file"
          accept={uploadRules.acceptedTypes.join(",")}
          className="sr-only"
          onChange={(e) => onProfilePhoto(e.target.files?.[0])}
        />
        {profilePhoto && (
          <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
            <img
              src={URL.createObjectURL(profilePhoto)}
              alt={t("Profile photo preview")}
              className="size-14 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{t(profilePhoto.name)}</p>
              <p className="text-xs text-muted-foreground">
                {t("Profile photo")}
              </p>
            </div>
            <button
              type="button"
              aria-label={t("Remove profile photo")}
              onClick={() => setProfilePhoto(null)}
              className="grid size-8 place-items-center rounded-full hover:bg-card"
            >
              <X className="size-4" />
            </button>
          </div>
        )}
      </div>

      <Button
        type="submit"
        disabled={busy}
        className="h-12 brand-gradient text-primary-foreground transition-transform hover:scale-[1.01]"
      >
        {t(busy ? "Submitting…" : "Submit Review")}
      </Button>
      <p className="text-xs text-muted-foreground">
        {t(
          "Reviews are moderated. Yours will appear on the site once our team approves it.",
        )}
      </p>
    </form>
  );
}
