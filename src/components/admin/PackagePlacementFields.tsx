import { packageSections } from "@/config/homepageSections";
import type { ContentSection } from "@/config/content";
import type { HomepagePlacements } from "@/types";
import { Input } from "@/components/ui/input";

export function PackagePlacementFields({
  value,
  onChange,
  sections,
}: {
  value: HomepagePlacements;
  onChange: (placements: HomepagePlacements) => void;
  sections: ContentSection[];
}) {
  return (
    <fieldset className="space-y-3 rounded-xl border bg-secondary/20 p-4">
      <legend className="px-1 text-sm font-semibold">
        Where should this card appear?
      </legend>
      <p className="text-xs leading-5 text-muted-foreground">
        Select homepage sections below. Leave all unchecked to show this package
        only on the All tour packages page. Country and trip length do not
        choose its homepage section.
      </p>
      {packageSections.map((option) => {
        const section = sections.find((item) => item.id === option.id);
        const selected = value[option.id] !== undefined;
        return (
          <div key={option.id} className="rounded-lg border bg-card p-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                aria-label={`Show in ${option.label}`}
                className="mt-1"
                checked={selected}
                onChange={(event) => {
                  const next = { ...value };
                  if (event.target.checked) next[option.id] = 1;
                  else delete next[option.id];
                  onChange(next);
                }}
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {section?.title}
                </span>
                {option.limit && (
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Up to {option.limit} live photo cards
                  </span>
                )}
                {section?.enabled === false && (
                  <span className="mt-1 block text-xs text-accent">
                    This entire section is hidden in Homepage settings.
                  </span>
                )}
              </span>
            </label>
            {selected && (
              <label className="mt-3 flex items-center justify-between gap-3 text-xs">
                <span>Card position (1 appears first)</span>
                <Input
                  aria-label={`Card position in ${option.label}`}
                  className="h-8 w-20"
                  type="number"
                  min={1}
                  value={value[option.id] ?? 1}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      [option.id]: Math.max(1, Number(event.target.value) || 1),
                    })
                  }
                />
              </label>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
