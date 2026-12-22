export type Letter = { name: string; email: string; subject: string; message: string };

export const letterText = (letter: Letter, labels: { name: string; email: string }) =>
  `${labels.name}: ${letter.name}\n${labels.email}: ${letter.email}\n\n${letter.message}`;

export const letterHref = (address: string, letter: Letter, text: string) =>
  `mailto:${address}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(text)}`;
