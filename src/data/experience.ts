import resumeTex from './resume.tex?raw';

export type Experience = {
  startDate: string;
  endDate: string;
  city: string;
  company: string;
  title: string;
  isCurrent: boolean;
  duration: string;
  durationShort: string;
  highlights: string[];
};

export type AdditionalExperience = {
  company: string;
  title: string;
  city: string;
  description: string;
};

// Earlier roles shown on the home-page timeline. They remain separate from the
// résumé's focused experience list, but round out the work recorded on LinkedIn.
export const additionalExperience: AdditionalExperience[] = [
  {
    company: 'Bitcoin Well',
    title: 'Junior Software Engineer',
    city: 'Edmonton, AB',
    description: 'Early software engineering role at Bitcoin Well before moving into the current Full Stack Software Engineer position.',
  },
  {
    company: 'University of Alberta',
    title: 'Full Stack Developer & Research Assistant (Contract)',
    city: 'Edmonton, AB',
    description: 'Combined full-stack development with research support in a university environment.',
  },
  {
    company: "Captain's Pizza",
    title: 'Full Stack Developer (Contract)',
    city: 'Edmonton, AB',
    description: 'Delivered contract web-development work for a local business.',
  },
];

function toPlainText(value: string) {
  return value
    .replace(/\\\$/g, '__RESUME_DOLLAR__')
    .replace(/\\(?:textrightarrow|rightarrow)/g, '→')
    .replace(/\$/g, '')
    .replace(/\\%/g, '%')
    .replace(/__RESUME_DOLLAR__/g, '$')
    .replace(/\\&/g, '&')
    .replace(/~/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDuration(startDate: string, endDate: string, compact = false) {
  const months: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  };
  const parseMonth = (date: string) => {
    if (date === 'Present') return new Date();
    const [, month, year] = date.match(/^([A-Za-z]+)\.?\s+(\d{4})$/) ?? [];
    return month && year ? new Date(Number(year), months[month.slice(0, 3).toLowerCase()] ?? 0, 1) : null;
  };
  const start = parseMonth(startDate);
  const end = parseMonth(endDate);
  if (!start || !end) return '';

  const totalMonths = Math.max(0, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth());
  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;
  return [
    years && (compact ? `${years}y` : `${years} ${years === 1 ? 'year' : 'years'}`),
    remainingMonths && (compact ? `${remainingMonths}m` : `${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`),
  ].filter(Boolean).join(' ');
}

/**
 * The bundled TeX résumé is the canonical source for professional experience.
 * This intentionally understands the compact \resumeHeading/itemize format in
 * src/data/resume.tex, avoiding a second copy of the same content. Astro's
 * static /resume.tex endpoint serves this source as the downloadable version.
 */
function parseExperience(tex: string): Experience[] {
  const section = tex.match(/\\section\{Experience\}([\s\S]*?)(?=\\section\{|$)/)?.[1] ?? '';
  const entries = section.matchAll(
    /\\resumeHeading\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}(?:\s*\{([^}]*)\})?\s*\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/g,
  );

  return Array.from(entries, ([, role, companyAndCity, dateRange, texDuration, items]) => {
    const divider = companyAndCity.lastIndexOf(' - ');
    const dates = toPlainText(dateRange).match(/^([A-Za-z]+\.?\s+\d{4})\s+-\s+(Present|[A-Za-z]+\.?\s+\d{4})/) ?? [];
    const startDate = dates[1] ?? '';
    const endDate = dates[2] ?? 'Present';
    const highlights = Array.from(items.matchAll(/\\item\s+([\s\S]*?)(?=\\item|$)/g), ([, item]) => toPlainText(item));

    return {
      company: toPlainText(divider === -1 ? companyAndCity : companyAndCity.slice(0, divider)),
      title: toPlainText(role),
      city: toPlainText(divider === -1 ? '' : companyAndCity.slice(divider + 3)),
      startDate,
      endDate,
      isCurrent: endDate === 'Present',
      duration: formatDuration(startDate, endDate),
      durationShort: toPlainText(texDuration ?? '') || formatDuration(startDate, endDate, true),
      highlights,
    };
  });
}

export const experience = parseExperience(resumeTex);
