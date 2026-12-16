const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function randomSocialImage() {
  const letter = letters[Math.floor(Math.random() * letters.length)];
  return `/og/${letter}.jpg?v=2`;
}
