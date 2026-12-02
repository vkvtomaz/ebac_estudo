const less = require("less");
const { minify } = require("terser");

module.exports = function (grunt) {
  function registerOutput(name, description, destination, generate) {
    grunt.registerTask(name, description, function () {
      const done = this.async();
      Promise.resolve()
        .then(generate)
        .then((content) => {
          grunt.file.write(destination, content);
          grunt.log.ok(destination);
          done();
        })
        .catch((error) => {
          grunt.log.error(error);
          done(false);
        });
    });
  }

  registerOutput("less", "Compila os estilos", "dist/assets/styles.css", async () => {
    const filename = "src/styles.less";
    const { css } = await less.render(grunt.file.read(filename), { filename });
    return css;
  });

  registerOutput("minify", "Minifica os scripts", "dist/assets/roulette.min.js", async () => {
    const sources = ["src/roulette.js", "src/wheel.js", "src/app.js"];
    const { code } = await minify(sources.map((file) => grunt.file.read(file)), { toplevel: true });
    return code + "\n";
  });

  grunt.registerTask("html", "Copia a página", () => {
    grunt.file.copy("src/index.html", "dist/index.html");
  });

  grunt.registerTask("default", ["less", "minify", "html"]);
};
