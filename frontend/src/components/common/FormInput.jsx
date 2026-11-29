import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormInput({
  label,
  id,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  disabled = false,
  as = "input",
  rows = 4,
  icon: Icon,
  className = "",
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const inputId = id || name;

  const baseInputClass = `w-full rounded-xl border bg-abyss/80 text-sm text-ink-primary placeholder:text-ink-secondary/60 transition-all duration-200 focus:outline-none focus:ring-2 ${
    error
      ? "border-pink/60 focus:border-pink focus:ring-pink/25"
      : "border-white/10 focus:border-cyan/60 focus:ring-cyan/20"
  } ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${
    Icon ? "pl-10" : "pl-4"
  } ${isPassword ? "pr-11" : "pr-4"} py-3 ${className}`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
          {required && <span className="ml-1 text-pink">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-secondary" />
        )}
        {as === "textarea" ? (
          <textarea
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            className={baseInputClass}
            {...rest}
          />
        ) : (
          <input
            id={inputId}
            name={name}
            type={resolvedType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className={baseInputClass}
            {...rest}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-secondary hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && !error && <p className="text-xs text-ink-secondary">{hint}</p>}
      {error && <p className="text-xs font-medium text-pink-glow">{error}</p>}
    </div>
  );
}
