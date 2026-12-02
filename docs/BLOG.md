# Blog da Thermopair

O blog fica em `/blog` dentro deste site. Os posts são escritos no WordPress
(hospedado na Flywheel) e o site lê esses posts pela REST API do WordPress no
momento do build. O visual é todo do site (DESIGN.md); o WordPress só guarda o
conteúdo.

## Páginas

- `/blog/` — lista de posts, o mais recente em destaque.
- `/blog/category/<categoria>/` — posts de uma categoria.
- `/blog/<slug>/` — o post, com bloco "Need help with this?" e formulário.

Código: `src/lib/blog.ts` (busca e tipos), `src/components/thermopair/Blog.tsx`
(componentes), `src/app/blog/` (páginas), estilos do texto em `.tp-prose`
no `globals.css`.

## Categorias

O site reconhece só estas quatro. No WordPress, crie as categorias com
exatamente estes slugs:

| Nome | Slug |
| --- | --- |
| Cooling | `cooling` |
| Heating | `heating` |
| Maintenance & Tips | `maintenance-tips` |
| Buying Guides | `buying-guides` |

## Ligar ao WordPress

1. Crie o site da Thermopair na Flywheel e publique pelo menos um post.
2. Confira no navegador: `https://SEU-SITE/wp-json/wp/v2/posts` deve mostrar
   os posts em JSON.
3. Local: copie `.env.example` para `.env.local` e preencha
   `WORDPRESS_API_URL=https://SEU-SITE/wp-json`.
4. GitHub Pages: em Settings > Secrets and variables > Actions > Variables,
   crie a variável `WORDPRESS_API_URL` com o mesmo valor.

Sem essa variável o blog usa os posts de exemplo de `src/lib/blog-samples.ts`,
que aparecem com o aviso "Sample post", ficam fora do sitemap e com
`noindex`. Antes do lançamento, apague os exemplos ou conecte o WordPress.

## Quando um post novo aparece

O site é estático. Um post novo entra no próximo build: a cada push no
`main`, quando alguém roda o workflow manualmente (Actions > Deploy to GitHub
Pages > Run workflow) ou na reconstrução diária automática.

## No WordPress

- Escreva os posts em inglês (público dos EUA).
- Imagem destacada vira a foto do post; preencha o texto alternativo.
- Resumo (excerpt) vira a descrição da lista e do Google.
- Scripts, iframes e formulários colados no conteúdo são removidos pelo site.
- As páginas públicas do próprio WordPress devem ficar fora do Google
  (Configurações > Leitura > "Evitar que mecanismos de busca indexem este
  site"), para não duplicar o conteúdo.
