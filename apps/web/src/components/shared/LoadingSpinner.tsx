interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
}

/**
 * Centred loading spinner with optional label.
 */
export default function LoadingSpinner({
  size = "md",
  label,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4 border",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-2",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizeClasses[size]} border-accent border-t-transparent rounded-full animate-spin`}
      />
      {label && (
        <p className="text-text-muted text-sm">{label}</p>
      )}
    </div>
  );
}
