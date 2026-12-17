interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  tone = 'light',
  align = 'left',
}: SectionHeaderProps) {
  const isDark = tone === 'dark';
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p
        className={`text-xs font-semibold tracking-widest uppercase ${
          isDark ? 'text-accent-emerald' : 'text-accent-dark'
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-3 text-3xl font-semibold tracking-tight sm:text-4xl ${
          isDark ? 'text-canvas' : 'text-charcoal'
        }`}
      >
        {title}
      </h2>
      <p
        className={`mt-4 text-base leading-relaxed sm:text-lg ${
          isDark ? 'text-slate-300' : 'text-ink-muted'
        }`}
      >
        {description}
      </p>
    </div>
  );
}
