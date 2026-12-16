// @refresh reload
import { createHandler, StartServer } from '@solidjs/start/server';
import { randomSocialImage } from '~/lib/socialImage';

const socialImageAlt =
  'A girl in a baseball cap beside the name mugisus on an abstract background.';

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const socialImage = `https://mugisus.me${randomSocialImage()}`;
      return (
        <html lang='en'>
          <head>
            <meta charset='utf-8' />
            <meta
              name='viewport'
              content='width=device-width, initial-scale=1'
            />
            <link rel='icon' href='/favicon.ico' />
            <link rel='apple-touch-icon' href='/apple-icon.png' />
            <title>mugisus</title>
            <meta name='description' content='A portfolio of mugisus' />
            <meta
              name='keywords'
              content='mugisus, 湊真之, 湊, 真之, Minato Masayuki, Masayuki Minato, Minato, Masayuki'
            />
            <meta property='og:title' content='mugisus' />
            {/* <meta property='og:description' content='A portfolio of mugisus' /> */}
            <meta property='og:description' content='' />
            <meta property='og:type' content='article' />
            <meta property='og:url' content='https://mugisus.me/' />
            <meta property='og:image' content={socialImage} />
            <meta property='og:image:width' content='1200' />
            <meta property='og:image:height' content='630' />
            <meta property='og:image:alt' content={socialImageAlt} />
            <meta
              property='article:published_time'
              content='2026-04-07T09:00:00Z'
            />
            <meta
              property='article:modified_time'
              content='2026-07-31T09:00:00Z'
            />
            <meta name='twitter:card' content='summary_large_image' />
            <meta name='twitter:image' content={socialImage} />
            <meta name='twitter:image:alt' content={socialImageAlt} />
            <meta name='twitter:site' content='@mugisus' />
            <meta name='twitter:creator' content='@mugisus' />
            <meta name='twitter:title' content='mugisus' />
            <link
              rel='stylesheet'
              href='https://use.typekit.net/msx5vjt.css?v=2'
            />

            <meta
              name='viewport'
              content='width=device-width, initial-scale=1, viewport-fit=cover'
            />
            {assets}
          </head>
          <body>
            <div id='app'>{children}</div>
            {scripts}
          </body>
        </html>
      );
    }}
  />
));
