import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { absoluteUrl, architectureOverviewMarkdown, ctaMarkdown, markdownResponse, mdLink } from '../lib/markdown';

export const GET: APIRoute = async () => {
  const overview = await architectureOverviewMarkdown();

  const body = `# ${site.name}

> Referenzarchitektur für eine souveräne Agenten-Plattform: Bausteine, Standards und Betriebsentscheidungen im Überblick, mit Fokus auf Datensouveränität.

Die Agenten-Plattform, die Ihnen gehört: Sie entscheiden, wo Ihre Daten liegen, welche Modelle Sie nutzen und wie Sie den Anbieter wechseln können. HTML-Version: ${absoluteUrl('/')}

## Die Architektur im Überblick

${overview}

## Rohrpost: Langzeitgedächtnis für KI

Wer Tokens ausgibt, soll das Wissen behalten. [Rohrpost](https://rohrpost.io/), ein Projekt des Autors, ist ein Langzeitgedächtnis für KI-Assistenten und Agenten, das auf eigener Infrastruktur laufen kann. Die Pipeline lautet Capture, Transport, Distill, Recall. Mehr dazu: ${mdLink('Rohrpost auf dieser Seite', '/rohrpost')}.

## Weitere Seiten

- ${mdLink('Wozu eine Agenten-Plattform?', '/warum')}
- ${mdLink('Souveränität und Compliance', '/souveraenitaet')}

## Weiterführende Angebote

- [${site.externe.stackitGuru.label}](${site.externe.stackitGuru.url}): Inoffizielle STACKIT-Tutorials, eigenes Angebot des Autors, nicht von STACKIT.

## Kontakt

${ctaMarkdown()}
`;

  return markdownResponse(body);
};
