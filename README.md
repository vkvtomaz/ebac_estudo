# Exercício Gulp | EBAC

Galeria desenvolvida para demonstrar a compilação de Sass, a compressão de imagens e a minificação de JavaScript com Gulp.

## Executar o projeto

Requer Node.js 20.19 ou superior e npm.

```sh
git clone --branch exercicio_gulp --single-branch https://github.com/vkvtomaz/ebac_estudo.git
cd ebac_estudo
npm install
npm run build
```

Abra `dist/index.html` para ver a galeria.

| Tarefa | Entrada | Saída |
| --- | --- | --- |
| `styles` | `src/styles/main.scss` | `dist/css/main.css` |
| `images` | `src/images/` | `dist/images/` |
| `scripts` | `src/scripts/` | `dist/js/` |

O build também copia o HTML para `dist/`. As imagens originais ficam em `src/images/`. Para executar uma tarefa individual, use `npx gulp styles`, `npx gulp images` ou `npx gulp scripts`.
