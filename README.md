# Roleta Dourada | Exercício Grunt

Simulador de roleta europeia com animação, giros livres e apostas com fichas fictícias. O exercício usa Grunt para compilar LESS e minificar JavaScript.

A versão pronta para jogar está em `dist/index.html`. Para recompilar localmente, use Node.js e npm.

```sh
npm ci
npm run build
```

| Tarefa | Entrada | Saída |
| --- | --- | --- |
| `less` | `src/styles.less` | `dist/assets/styles.css` |
| `minify` | `src/roulette.js`, `src/wheel.js` e `src/app.js` | `dist/assets/roulette.min.js` |
| `html` | `src/index.html` | `dist/index.html` |

O comando `npm run build` executa a tarefa padrão do Grunt.
