function createWheel(canvas, roulette) {
  const output = canvas.getContext("2d");
  let ctx = output;
  const { TAU, order, step, color } = roulette;
  const center = canvas.width / 2;
  const scale = canvas.width / 540;
  const zeroAngle = -Math.PI / 2;
  const palette = {
    red: ["#e05252", "#a12637", "#591520"],
    black: ["#454945", "#262b2a", "#121715"],
    green: ["#4ca988", "#25785a", "#124432"]
  };

  function disk(radius, fill) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function stroke(radius, fill, weight) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.strokeStyle = fill;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function metal(radius, shades) {
    const fill = ctx.createLinearGradient(-radius, -radius, radius, radius);
    for (const [offset, shade] of shades) fill.addColorStop(offset, shade);
    return fill;
  }

  function radial(inner, outer, shades) {
    const fill = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
    for (const [offset, shade] of shades) fill.addColorStop(offset, shade);
    return fill;
  }

  function ringSlice(inner, outer, start, end, fill, border) {
    ctx.beginPath();
    ctx.arc(0, 0, outer, start, end);
    ctx.arc(0, 0, inner, end, start, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  function decorativePin(angle, distance, size) {
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(0, -distance);
    disk(size, "#17201b");
    disk(size * .68, "#cbab6a");
    ctx.restore();
  }

  function layer(paint) {
    const surface = document.createElement("canvas");
    surface.width = canvas.width;
    surface.height = canvas.height;
    ctx = surface.getContext("2d");
    ctx.translate(center, center);
    ctx.scale(scale, scale);
    paint();
    ctx = output;
    return surface;
  }

  const base = layer(() => {
    ctx.save();
    ctx.shadowColor = "#000b";
    ctx.shadowBlur = 27;
    ctx.shadowOffsetY = 14;
    disk(246, "#0c1714");
    ctx.restore();

    const brass = metal(245, [[0, "#fff0ae"], [.22, "#9c692f"], [.40, "#e6b877"], [.56, "#5f3c1c"], [.76, "#dba35b"], [1, "#fff0ad"]]);
    const wood = radial(189, 242, [[0, "#2b130e"], [.4, "#764025"], [.63, "#aa6840"], [.85, "#3d1f15"], [1, "#7f5030"]]);
    disk(246, brass);
    disk(242, "#2d1b10");
    disk(239, wood);
    for (let i = 0; i < 14; i++) stroke(223 + i, i % 3 === 0 ? "#e8ab7455" : "#1c100f55", i % 3 === 0 ? .55 : .35);
    disk(227, "#0f1e19");
    stroke(227, brass, 1.7);
    disk(220, radial(192, 223, [[0, "#1d2e25"], [.52, "#304639"], [.85, "#101a16"], [1, "#1c211a"]]));
    stroke(220, "#3b3928", .85);
    stroke(197, "#caa769", 1.25);
    for (let i = 0; i < 12; i++) decorativePin(i * TAU / 12, 233, 2.8);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 8 + .10);
      ctx.translate(0, -212);
      ctx.scale(1.2, .82);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#282319";
      ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeStyle = "#b9925577";
      ctx.lineWidth = .8;
      ctx.strokeRect(-4, -4, 8, 8);
      ctx.restore();
    }
  });
  const rotor = layer(() => {
    ctx.save();
    const brass = metal(245, [[0, "#fff0ae"], [.22, "#9c692f"], [.40, "#e6b877"], [.56, "#5f3c1c"], [.76, "#dba35b"], [1, "#fff0ad"]]);
    disk(194, "#171a15");
    for (let i = 0; i < order.length; i++) {
      const n = order[i];
      const angle = zeroAngle + i * step;
      const tones = palette[color(n)];
      const start = angle - step / 2;
      const end = angle + step / 2;
      ringSlice(160, 190, start, end,
        radial(160, 190, [[0, tones[2]], [.55, tones[1]], [1, tones[0]]]), "#c19d5d80");
      ringSlice(129, 159, start, end,
        radial(129, 159, [[0, tones[0]], [.3, tones[1]], [1, tones[2]]]), "#dbb675af");
      ctx.save();
      ctx.rotate(i * step);
      ctx.translate(0, -176);
      ctx.fillStyle = "#fff3d9";
      ctx.font = '700 14px Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(n), 0, 0);
      ctx.restore();
    }
    stroke(191, brass, 2);
    stroke(160, "#d9b573", 1);
    stroke(129, brass, 2);
    disk(126, radial(0, 126, [[0, "#23372a"], [.73, "#182821"], [1, "#304638"]]));
    for (const radius of [43, 58, 79, 101, 118]) stroke(radius, "#c29b5d32", .75);
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 12);
      ctx.strokeStyle = "#bb995732";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(0, -114);
      ctx.stroke();
      ctx.restore();
    }
    for (let arm = 0; arm < 4; arm++) {
      ctx.save();
      ctx.rotate(arm * TAU / 4);
      ctx.fillStyle = brass;
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(-1, -65);
      ctx.lineTo(1, -65);
      ctx.lineTo(5, -12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    disk(30, "#222518");
    stroke(30, "#aa7d42", 1.4);
    disk(23, metal(26, [[0, "#fff2b3"], [.45, "#9c6537"], [.66, "#f0c57d"], [1, "#85562e"]]));
    disk(13, "#4d391f");
    stroke(11, "#e6b76d", 1);
    ctx.restore();
  });

  return function draw(rotation, ball, selected = null) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);
    ctx.translate(center, center);
    ctx.scale(scale, scale);
    ctx.save();
    ctx.rotate(rotation);
    ctx.drawImage(rotor, -270, -270, 540, 540);
    if (selected !== null) {
      const a = zeroAngle + order.indexOf(selected) * step;
      ringSlice(129, 190, a - step / 2, a + step / 2, "#ffdc7842", "#ffe5a7");
    }
    ctx.restore();
    const brass = metal(245, [[0, "#fff0ae"], [.22, "#9c692f"], [.40, "#e6b877"], [.56, "#5f3c1c"], [.76, "#dba35b"], [1, "#fff0ad"]]);

    if (ball) {
      const a = ball.angle + zeroAngle;
      ctx.save();
      ctx.translate(Math.cos(a) * ball.radius, Math.sin(a) * ball.radius);
      ctx.shadowColor = "#0009";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 3;
      const pearl = ctx.createRadialGradient(-2.2, -2.7, .2, 0, 0, 7.8);
      pearl.addColorStop(0, "#fff");
      pearl.addColorStop(.55, "#f6edd4");
      pearl.addColorStop(1, "#8e8065");
      disk(7.3, pearl);
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = "#100d08";
    ctx.shadowBlur = 7;
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(-11, -250);
    ctx.lineTo(11, -250);
    ctx.lineTo(0, -229);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
}
