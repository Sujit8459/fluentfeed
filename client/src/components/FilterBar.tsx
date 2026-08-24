import { SlidersHorizontal, X } from "lucide-react";
import CustomSelect from "./ui/CustomSelect";
import { Button } from "./ui/Button";
import { LEVELS, GOALS, TIMES, COUNTRIES } from "../utils/constants";
import type { PartnerFilters } from "../types";

interface FilterBarProps {
  filters: PartnerFilters;
  onChange: (filters: PartnerFilters) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-2">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filters
      </span>

      {/* English Level */}
      <CustomSelect
        value={filters.englishLevel || ""}
        onChange={(value) =>
          onChange({
            ...filters,
            englishLevel:
              value as PartnerFilters["englishLevel"],
          })
        }
        options={[
          { value: "", label: "Any level" },
          ...LEVELS.map((level) => ({
            value: level,
            label: level,
          })),
        ]}
        className="!w-auto py-2 text-xs"
      />

      {/* Learning Goal */}
      <CustomSelect
        value={filters.learningGoal || ""}
        onChange={(value) =>
          onChange({
            ...filters,
            learningGoal:
              value as PartnerFilters["learningGoal"],
          })
        }
        options={[
          { value: "", label: "Any goal" },
          ...GOALS.map((goal) => ({
            value: goal,
            label: goal,
          })),
        ]}
        className="!w-auto py-2 text-xs"
      />

      {/* Country */}
      <CustomSelect
        value={filters.country || ""}
        onChange={(value) =>
          onChange({
            ...filters,
            country: value,
          })
        }
        options={[
          { value: "", label: "Any country" },
          ...COUNTRIES.map((country) => ({
            value: country,
            label: country,
          })),
        ]}
        className="!w-auto py-2 text-xs"
      />

      {/* Preferred Time */}
      <CustomSelect
        value={filters.preferredTime || ""}
        onChange={(value) =>
          onChange({
            ...filters,
            preferredTime:
              value as PartnerFilters["preferredTime"],
          })
        }
        options={[
          { value: "", label: "Any time" },
          ...TIMES.map((time) => ({
            value: time,
            label: time,
          })),
        ]}
        className="!w-auto py-2 text-xs"
      />

      {/* Clear Filters */}
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange({
              englishLevel: "",
              learningGoal: "",
              country: "",
              preferredTime: "",
            })
          }
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}