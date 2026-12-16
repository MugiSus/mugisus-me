import { randomSocialImage } from '~/lib/socialImage';

export function GET() {
  return new Response(null, {
    status: 302,
    headers: {
      'Location': randomSocialImage(),
      'Cache-Control': 'no-store',
    },
  });
}
