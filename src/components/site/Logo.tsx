import newLogo from "@/assets/new_logo.jpg";

interface LogoProps {
  className?: string;
  markOnly?: boolean;
}

export function Logo({ className, markOnly = false }: LogoProps) {
  return (
    <img
      src={newLogo}
      alt="Artchitectours"
      className={`${className} object-contain`}
    />
  );
}
