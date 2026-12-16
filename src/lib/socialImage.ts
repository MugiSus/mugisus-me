const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const secretChance = 0.01;

export function randomSocialImage() {
  if (Math.random() < secretChance) return '/og/heart.png';

  const letter = letters[Math.floor(Math.random() * letters.length)];
  return `/og/${letter}.jpg?v=2`;
}
