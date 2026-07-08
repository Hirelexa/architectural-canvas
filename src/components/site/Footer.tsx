export function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-paper">
      <div className="flex items-center justify-between px-4 md:px-8 py-4">
        <div className="flex items-center gap-3 border-2 border-ink px-3 py-2">
          <span className="flex h-8 w-8 items-center justify-center bg-ink text-paper font-bold text-lg">
            a
          </span>
          <span className="font-bold text-sm uppercase tracking-tight">
            artchitectours
          </span>
        </div>
        <p className="text-[11px] md:text-xs text-graphite uppercase tracking-wider">
          © {new Date().getFullYear()} Artchitectours. All rights reserved
        </p>
      </div>
    </footer>
  );
}