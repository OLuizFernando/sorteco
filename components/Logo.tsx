type LogoProps = {
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
  className?: string;
};

const SIZES = {
  sm: "text-2xl",
  md: "text-4xl",
  lg: "text-6xl sm:text-7xl",
};

// O wordmark é texto, não imagem: `sorteco` em azul-noite (creme sobre fundo
// escuro) e o `!` em coral. O leitor de tela lê "Sorteco".
export default function Logo({ size = "md", onDark, className }: LogoProps) {
  return (
    <span
      className={`font-display leading-none font-extrabold tracking-tight ${SIZES[size]} ${
        onDark ? "text-cream" : "text-navy"
      } ${className ?? ""}`}
      aria-label="Sorteco"
      role="img"
    >
      sorteco<span className="text-coral">!</span>
    </span>
  );
}
