import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export function NumberField(p: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{p.label}</Label>
      <Input
        id={id}
        className="h-11 lg:h-9"
        inputMode="decimal"
        autoComplete="off"
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
      />
    </div>
  );
}

export function SelectField(p: {
  label: string;
  value: string;
  options: [value: string, label: string][];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-2 [&>[data-slot=native-select-wrapper]]:w-full">
      <Label htmlFor={id}>{p.label}</Label>
      <NativeSelect
        id={id}
        className="h-11 truncate text-base lg:h-9 lg:text-sm"
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
      >
        {p.options.map(([v, l]) => (
          <NativeSelectOption key={v} value={v}>{l}</NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
