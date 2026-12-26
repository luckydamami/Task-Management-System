import { useId } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { THEME } from "../../constants/themeConstants.js";
import useTheme from "../../hooks/useTheme.js";

const options = [
  { value: THEME.LIGHT, label: "Light", icon: Sun },
  { value: THEME.DARK, label: "Dark", icon: Moon },
  { value: THEME.SYSTEM, label: "System", icon: Monitor },
];

function ThemeSwitcher() {
  const name = useId();
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
        Appearance
      </legend>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-background p-1.5">
        {options.map(({ value, label, icon: Icon }) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
              className="peer sr-only"
            />
            <span
              className={`
                flex min-h-14 flex-col items-center justify-center gap-1
                rounded-lg text-xs font-semibold
                peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
                peer-focus-visible:outline-focus-ring
                motion-safe:transition-colors motion-safe:duration-200
                ${
                  theme === value
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }
              `}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default ThemeSwitcher;
