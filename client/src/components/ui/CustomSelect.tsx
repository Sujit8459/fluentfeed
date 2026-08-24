import { useEffect, useRef, useState } from "react";

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  className?: string;
}

export default function CustomSelect({
  value,
  options,
  onChange,
  className = "",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  // Close when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleSelect = (option: Option) => {
    onChange(option.value);
    setOpen(false);
  };

  const handleToggle = () => {
    setOpen((current) => {
      const next = !current;

      if (next) {
        const selectedIndex = options.findIndex(
          (option) => option.value === value
        );

        setHighlightedIndex(
          selectedIndex >= 0 ? selectedIndex : 0
        );
      }

      return next;
    });
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (!open) {
      if (
        event.key === "Enter" ||
        event.key === " " ||
        event.key === "ArrowDown"
      ) {
        event.preventDefault();
        handleToggle();
      }

      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightedIndex((current) =>
        current >= options.length - 1 ? 0 : current + 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightedIndex((current) =>
        current <= 0 ? options.length - 1 : current - 1
      );
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      const option = options[highlightedIndex];

      if (option) {
        handleSelect(option);
      }
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
    >
      {/* Dropdown button */}
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className="flex w-full min-w-[120px] items-center justify-between gap-2 rounded-control border border-border bg-white px-3 py-2 text-left text-sm text-primary transition hover:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <span className="truncate">
          {selectedOption?.label ?? options[0]?.label ?? "Select..."}
        </span>

        {/* Chevron */}
        <svg
          className={`h-4 w-4 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Options */}
      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1 w-full min-w-[180px] overflow-hidden rounded-control border border-border bg-white py-1 shadow-lg"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted =
              index === highlightedIndex;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() =>
                  setHighlightedIndex(index)
                }
                onClick={() => handleSelect(option)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
                  isHighlighted
                    ? "bg-primary/5 text-primary"
                    : "bg-white text-primary"
                } ${
                  isSelected ? "font-medium" : ""
                }`}
              >
                <span>{option.label}</span>

                {isSelected && (
                  <svg
                    className="h-4 w-4 text-primary"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.42l-7.25 7.25a1 1 0 01-1.42 0l-3.25-3.25a1 1 0 111.42-1.42l6.54-6.54a1 1 0 011.42 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}