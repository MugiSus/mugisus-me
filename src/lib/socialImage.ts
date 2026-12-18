const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const secretChance = 0.01;

export function randomSocialImage() {
  const image =
    Math.random() < secretChance
      ? 'heart.png'
      : `${letters[Math.floor(Math.random() * letters.length)]}.jpg`;

  return `/og/${image}?v=3`;
}
