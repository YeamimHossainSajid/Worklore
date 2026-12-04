import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/** Editable suggestions: unknown or empty owners remain representable for review. */
export function OwnerInput({
  value,
  onValueChange,
  options,
  id,
  'aria-describedby': description,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  id?: string;
  'aria-describedby'?: string;
}) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = [...new Set(options)].filter((name) =>
    name.toLowerCase().includes(value.toLowerCase().trim()),
  );
  const choose = (name: string) => {
    onValueChange(name);
    setOpen(false);
    setActive(-1);
  };
  return (
    <div
      className="owner-combobox"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <input
        id={id}
        role="combobox"
        data-escape-owner={open || undefined}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={menuId}
        aria-describedby={description}
        aria-activedescendant={
          open && active >= 0 && matches[active] ? `${menuId}-${active}` : undefined
        }
        value={value}
        onFocus={() => {
          setOpen(true);
          setActive(-1);
        }}
        onChange={(e) => {
          onValueChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
            if (matches.length)
              setActive((current) =>
                current < 0
                  ? e.key === 'ArrowDown'
                    ? 0
                    : matches.length - 1
                  : (current + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length,
              );
          }
          if (e.key === 'Enter' && open && matches[active]) {
            e.preventDefault();
            choose(matches[active]);
          }
        }}
      />
      <ChevronDown size={15} aria-hidden="true" />
      {open && (
        <div
          className="owner-suggestions"
          id={menuId}
          role="listbox"
          aria-label="Owner suggestions"
        >
          {matches.map((name, index) => (
            <button
              type="button"
              tabIndex={-1}
              role="option"
              aria-selected={index === active}
              id={`${menuId}-${index}`}
              key={name}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(name)}
            >
              {name}
            </button>
          ))}
          {!matches.length && (
            <div className="owner-empty">
              No matching team member. You can keep the name for review.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
