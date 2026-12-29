// @refresh reload
import { createHandler, StartServer } from '@solidjs/start/server';
import { getPageMeta } from '~/lib/meta';
import { randomSocialImage } from '~/lib/socialImage';

const socialImageAlt = 'A girl in a baseball cap beside mugisus.me.';

export default createHandler((context) => {
  const pathname = new URL(context.request.url).pathname;
  const meta = getPageMeta(pathname);

  return (
    <StartServer
      document={({ assets, children, scripts }) => {
        const socialImage =
          meta.image ?? `https://mugisus.me${randomSocialImage()}`;
        const ogImageAlt = meta.image
          ? (meta.imageAlt ?? meta.title)
          : socialImageAlt;
        const imageWidth = meta.image ? meta.imageWidth : 1200;
        const imageHeight = meta.image ? meta.imageHeight : 630;
        return (
          <html lang='en'>
            <head>
              <meta charset='utf-8' />
              <meta
                name='viewport'
                content='width=device-width, initial-scale=1, viewport-fit=cover'
              />
              <link rel='icon' href='/favicon.ico' />
              <link rel='apple-touch-icon' href='/apple-icon.png' />
              <title>{meta.title}</title>
              <meta name='description' content={meta.description} />
              {meta.noindex ? (
                <meta name='robots' content='noindex, nofollow' />
              ) : null}
              <meta
                name='keywords'
                content='mugisus, 湊真之, 湊, 真之, Minato Masayuki, Masayuki Minato, Minato, Masayuki'
              />
              <meta property='og:title' content={meta.title} />
              <meta property='og:description' content={meta.ogDescription} />
              <meta property='og:type' content='article' />
              <meta property='og:url' content={meta.url} />
              <meta property='og:image' content={socialImage} />
              {imageWidth && imageHeight ? (
                <>
                  <meta
                    property='og:image:width'
                    content={String(imageWidth)}
                  />
                  <meta
                    property='og:image:height'
                    content={String(imageHeight)}
                  />
                </>
              ) : null}
              <meta property='og:image:alt' content={ogImageAlt} />
              <meta
                property='article:published_time'
                content={meta.publishedTime ?? '2026-04-07T09:00:00Z'}
              />
              <meta
                property='article:modified_time'
                content={
                  meta.modifiedTime ??
                  meta.publishedTime ??
                  '2026-07-31T09:00:00Z'
                }
              />
              <meta name='twitter:card' content='summary_large_image' />
              <meta name='twitter:image' content={socialImage} />
              <meta name='twitter:image:alt' content={ogImageAlt} />
              <meta name='twitter:site' content='@mugisus' />
              <meta name='twitter:creator' content='@mugisus' />
              <meta name='twitter:title' content={meta.title} />
              {meta.ogDescription ? (
                <meta name='twitter:description' content={meta.ogDescription} />
              ) : null}
              <script defer src='https://use.typekit.net/msx5vjt.js' />
              <script type='module'>window.Typekit?.load()</script>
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
  );
});
