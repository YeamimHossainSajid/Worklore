import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

type Option = string | { value: string; label: string; disabled?: boolean };
export function AppSelect({
  value,
  onValueChange,
  options,
  label,
  id,
  disabled,
  className = '',
  'aria-describedby': description,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly Option[];
  label?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  'aria-describedby'?: string;
}) {
  return (
    <Select.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <Select.Trigger
        id={id}
        aria-label={label}
        aria-describedby={description}
        className={`select-trigger ${className}`}
      >
        <Select.Value placeholder={label ?? 'Choose an option'} />
        <Select.Icon asChild>
          <ChevronDown size={15} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="select-menu"
          position="popper"
          sideOffset={5}
          collisionPadding={10}
          onEscapeKeyDown={(event) => event.stopPropagation()}
        >
          <Select.ScrollUpButton className="select-scroll">
            <ChevronUp size={15} />
          </Select.ScrollUpButton>
          <Select.Viewport className="select-options">
            {options.map((option) => {
              const item = typeof option === 'string' ? { value: option, label: option } : option;
              return (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className="select-option"
                >
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={15} aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              );
            })}
          </Select.Viewport>
          <Select.ScrollDownButton className="select-scroll">
            <ChevronDown size={15} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
