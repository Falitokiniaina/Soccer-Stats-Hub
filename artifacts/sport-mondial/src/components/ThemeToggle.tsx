import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { isDark, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "relative flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300",
        isDark
          ? "border-border bg-white/5 text-yellow-300 hover:bg-white/10"
          : "border-gray-200 bg-white text-amber-500 hover:bg-gray-50 shadow-sm",
        className
      )}
      title={isDark ? "Passer au mode clair" : "Passer au mode sombre"}
      aria-label={isDark ? "Mode clair" : "Mode sombre"}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
