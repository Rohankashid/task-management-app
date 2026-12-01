import * as PopoverPrimitive from '@radix-ui/react-popover';
import { format, isValid, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { cn } from '../../lib/utils';

interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Pick a due date',
  invalid,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const selectedDate = value ? parseISO(value) : undefined;
  const validDate = selectedDate && isValid(selectedDate) ? selectedDate : undefined;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div className="relative flex items-center">
        <PopoverPrimitive.Trigger asChild>
          <button
            id={id}
            type="button"
            aria-invalid={invalid}
            className={cn(
              'flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-zinc-200 bg-white px-2.5 py-1 pr-7 text-left text-[13px] transition-colors hover:bg-zinc-50 focus-visible:border-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10',
              !validDate && 'text-zinc-400',
              validDate && 'text-zinc-900',
              invalid && 'border-rose-500 focus-visible:ring-rose-500/20',
            )}
          >
            <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span className="truncate">
              {validDate ? format(validDate, 'MMM d, yyyy') : placeholder}
            </span>
          </button>
        </PopoverPrimitive.Trigger>

        {validDate && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            aria-label="Clear due date"
            className="absolute right-1.5 rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-[60] rounded-lg border border-zinc-200 bg-white p-3 shadow-xl ring-1 ring-zinc-950/5 focus:outline-none"
        >
          <DayPicker
            mode="single"
            selected={validDate}
            onSelect={(day) => {
              onChange(day ? format(day, 'yyyy-MM-dd') : '');
              setOpen(false);
            }}
            showOutsideDays
            classNames={{
              months: 'flex flex-col',
              month: 'space-y-3',
              month_caption: 'flex items-center justify-between px-1',
              caption_label: 'text-[13px] font-semibold text-zinc-900',
              nav: 'flex items-center gap-1',
              button_previous:
                'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-100',
              button_next:
                'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-100',
              month_grid: 'w-full border-collapse',
              weekdays: 'flex',
              weekday:
                'w-8 text-center text-[11px] font-medium uppercase text-zinc-400',
              week: 'mt-1 flex w-full',
              day: 'h-8 w-8 p-0 text-center text-xs',
              day_button:
                'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900',
              selected:
                '[&>button]:bg-zinc-900 [&>button]:text-white [&>button]:hover:bg-zinc-800 [&>button]:hover:text-white',
              today: '[&>button]:ring-1 [&>button]:ring-zinc-400',
              outside: '[&>button]:text-zinc-300',
              disabled: '[&>button]:opacity-40 [&>button]:cursor-not-allowed',
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === 'left' ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                ),
            }}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
