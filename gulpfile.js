const { dest, parallel, src } = require('gulp');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const sass = require('gulp-sass')(require('sass'));
const sharp = require('sharp');
const terser = require('gulp-terser');

function styles() {
  return pipeline(
    src('src/styles/main.scss'),
    sass({ style: 'compressed' }),
    dest('dist/css')
  );
}

function scripts() {
  return pipeline(
    src('src/scripts/**/*.js'),
    terser(),
    dest('dist/js')
  );
}

function images() {
  const compressImage = new Transform({
    objectMode: true,
    transform(file, _encoding, callback) {
      const image = sharp(file.contents).autoOrient();
      const encoder = file.extname.toLowerCase() === '.png'
        ? image.png({ compressionLevel: 9, palette: true, quality: 85, effort: 8 })
        : image.jpeg({ quality: 78, mozjpeg: true });

      encoder.toBuffer().then((compressed) => {
        if (compressed.length < file.contents.length) {
          file.contents = compressed;
        }
        callback(null, file);
      }, callback);
    },
  });

  return pipeline(
    src('src/images/**/*.{jpg,jpeg,png}', { encoding: false, nodir: true }),
    compressImage,
    dest('dist/images')
  );
}

function pages() {
  return pipeline(src('src/index.html'), dest('dist'));
}

exports.styles = styles;
exports.scripts = scripts;
exports.images = images;
exports.default = parallel(styles, images, scripts, pages);
