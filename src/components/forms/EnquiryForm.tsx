import { useLanguage } from "@/i18n/LanguageProvider";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enquiriesService } from "@/services/api";
import type { EnquiryType } from "@/types";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(24),
  email: z.string().trim().email("Please enter a valid email").max(160),
  travelDate: z.string().optional(),
  travelers: z.string().optional(),
  message: z.string().trim().max(1000).optional(),
});

interface EnquiryFormProps {
  type?: EnquiryType;
  context?: string;
  submitLabel?: string;
  compact?: boolean;
}

export function EnquiryForm({
  type = "tour",
  context = "",
  submitLabel = "Request This Package",
  compact,
}: EnquiryFormProps) {
  const { t } = useLanguage();

  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    travelDate: "",
    travelers: "2",
    message: "",
  });
  const [busy, setBusy] = useState(false);

  const set =
    (key: keyof typeof values) => (e: { target: { value: string } }) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const parsed = schema.safeParse(values);
        if (!parsed.success) {
          toast.error(
            t(parsed.error.issues[0]?.message ?? "Please check the form."),
          );
          return;
        }
        setBusy(true);
        try {
          await enquiriesService.submit({
            type,
            name: values.name,
            phone: values.phone,
            email: values.email,
            request: context || "General enquiry",
            payload: {
              travelDate: values.travelDate,
              travelers: values.travelers,
              message: values.message,
            },
          });
          toast.success(t("Enquiry received. We'll reply within 24 hours."));
          setValues({
            name: "",
            phone: "",
            email: "",
            travelDate: "",
            travelers: "2",
            message: "",
          });
        } catch (error: any) {
          toast.error(
            t(
              error?.message ||
                "Unable to submit your quote request. Please try again.",
            ),
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
        <div className="grid gap-2">
          <Label htmlFor="eq-name">{t("Name")}</Label>
          <Input
            id="eq-name"
            value={values.name}
            onChange={set("name")}
            maxLength={80}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="eq-phone">{t("Phone")}</Label>
          <Input
            id="eq-phone"
            type="tel"
            inputMode="tel"
            value={values.phone}
            onChange={set("phone")}
            maxLength={24}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="eq-email">{t("Email")}</Label>
          <Input
            id="eq-email"
            type="email"
            inputMode="email"
            value={values.email}
            onChange={set("email")}
            maxLength={160}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="eq-date">{t("Travel date")}</Label>
          <Input
            id="eq-date"
            type="date"
            value={values.travelDate}
            onChange={set("travelDate")}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="eq-travelers">{t("Number of travelers")}</Label>
          <Input
            id="eq-travelers"
            type="number"
            min={1}
            max={60}
            value={values.travelers}
            onChange={set("travelers")}
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="eq-message">{t("Message")}</Label>
        <Textarea
          id="eq-message"
          rows={4}
          maxLength={1000}
          value={values.message}
          onChange={set("message")}
          placeholder={t(
            "Tell us about your plans, preferred hotels, or anything special.",
          )}
        />
      </div>

      <Button
        type="submit"
        disabled={busy}
        className="h-12 brand-gradient text-primary-foreground transition-transform hover:scale-[1.01]"
      >
        {t(busy ? "Sending…" : submitLabel)}
      </Button>
      <p className="text-xs text-muted-foreground">
        {t(
          "We reply by phone or email within one business day. Your details are never shared.",
        )}
      </p>
    </form>
  );
}
