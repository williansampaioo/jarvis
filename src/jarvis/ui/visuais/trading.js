(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var COLORS = { cyan: "#27d9ff", blue: "#1683ff", white: "#d9f7ff", magenta: "#ee5bff", green: "#28f3a2" };

  function seeded(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function glow(ctx, color, blur, alpha) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.globalAlpha = alpha;
  }

  JarvisVisuais.registrar({
    id: "trading",
    nome: "Painel Holográfico",
    descricao: "Busto holográfico com anéis orbitais e dados de demonstração.",
    paleta: "trading",
    hud: true,
    criar: function () {
      var random = seeded(73);
      var particles = [];
      var i;
      for (i = 0; i < 118; i++) {
        particles.push({
          angle: random() * TAU,
          radius: 0.42 + random() * 0.52,
          height: -0.46 + random() * 1.08,
          speed: 0.08 + random() * 0.22,
          size: 0.6 + random() * 2.1,
          phase: random() * TAU,
        });
      }

      var state = { t: 0, rotation: 0, energy: 0, offline: 0 };

      return {
        desenhar: function (ctx, q) {
          var dt = clamp(q.dt || 0, 0, 0.1);
          var level = clamp(q.nivel || 0, 0, 1);
          var listening = q.estado === "listening";
          var thinking = q.estado === "thinking";
          var speaking = q.estado === "speaking";
          var offline = q.estado === "offline";
          state.t += dt;
          state.rotation += dt * (0.16 + (thinking ? 0.16 : 0));
          state.energy += (level * (listening || speaking ? 1 : 0) - state.energy) * Math.min(1, dt * 7);
          state.offline += ((offline ? 1 : 0) - state.offline) * Math.min(1, dt * 3);

          var base = Math.min(q.w, q.h);
          var scale = clamp(base / 620, 0.56, 1.12);
          var cx = q.x + q.w * 0.5;
          var cy = q.y + q.h * 0.49;
          var lift = Math.sin(state.t * 1.25) * 3 * scale;
          var pulse = 1 + state.energy * 0.055 + Math.sin(state.t * 2.2) * 0.012;
          var cyan = offline ? "#537a9d" : COLORS.cyan;
          var blue = offline ? "#26466e" : COLORS.blue;
          var white = offline ? "#8da2b3" : COLORS.white;

          ctx.save();
          ctx.translate(cx, cy + lift);
          ctx.scale(scale * pulse, scale * pulse);
          ctx.lineCap = "round";

          var halo = ctx.createRadialGradient(0, -40, 10, 0, -40, 265);
          halo.addColorStop(0, "rgba(29, 183, 255, .18)");
          halo.addColorStop(.55, "rgba(10, 88, 214, .07)");
          halo.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = halo;
          ctx.globalAlpha = 1 - state.offline * .45;
          ctx.beginPath(); ctx.arc(0, -35, 265, 0, TAU); ctx.fill();

          var ring;
          for (ring = 0; ring < 4; ring++) {
            ctx.save();
            ctx.rotate(state.rotation * (ring % 2 ? -0.7 : 0.45) + ring * 0.6);
            ctx.strokeStyle = ring === 2 ? COLORS.magenta : cyan;
            ctx.lineWidth = ring === 2 ? 2.2 : 1.2;
            glow(ctx, ctx.strokeStyle, ring === 2 ? 15 : 9, 0.26 + ring * 0.07);
            ctx.beginPath();
            ctx.ellipse(0, ring === 2 ? 54 : -34 + ring * 21, 152 + ring * 18, 25 + ring * 3, 0, 0, TAU);
            ctx.stroke();
            ctx.restore();
          }

          ctx.globalAlpha = 0.32;
          ctx.strokeStyle = cyan;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 9]);
          ctx.beginPath(); ctx.arc(0, -55, 138, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -55, 166, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);

          var beam = ctx.createLinearGradient(0, 170, 0, 40);
          beam.addColorStop(0, "rgba(30, 210, 255, .18)");
          beam.addColorStop(1, "rgba(30, 130, 255, 0)");
          ctx.fillStyle = beam;
          ctx.globalAlpha = 0.9;
          ctx.beginPath(); ctx.moveTo(-64, 190); ctx.lineTo(64, 190); ctx.lineTo(112, 46); ctx.lineTo(-112, 46); ctx.closePath(); ctx.fill();

          for (i = 0; i < particles.length; i++) {
            var particle = particles[i];
            var angle = particle.angle + state.t * particle.speed + state.rotation * (particle.height + 0.7);
            var px = Math.cos(angle) * particle.radius * 180;
            var py = particle.height * 220;
            var depth = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(angle));
            var twinkle = 0.45 + 0.55 * Math.sin(state.t * 2.5 + particle.phase) ** 2;
            ctx.fillStyle = i % 13 === 0 ? COLORS.magenta : cyan;
            glow(ctx, ctx.fillStyle, 8, depth * twinkle * (0.45 + state.energy * 0.5));
            ctx.beginPath(); ctx.arc(px, py, particle.size * (0.7 + depth), 0, TAU); ctx.fill();
          }

          drawBust(ctx, cyan, blue, white, state.t, state.energy, speaking);
          drawPlatform(ctx, cyan, blue, state.t, state.energy);
          ctx.restore();
        },
      };
    },
  });

  function drawBust(ctx, cyan, blue, white, time, energy, speaking) {
    var scan = -112 + ((time * (speaking ? 90 : 48)) % 224);
    var head = ctx.createRadialGradient(-18, -116, 5, 20, -82, 82);
    head.addColorStop(0, "rgba(183, 247, 255, .95)");
    head.addColorStop(.22, "rgba(32, 165, 241, .9)");
    head.addColorStop(.72, "rgba(8, 38, 100, .95)");
    head.addColorStop(1, "rgba(2, 12, 37, .2)");

    ctx.fillStyle = head;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(-50, -100); ctx.quadraticCurveTo(-56, -166, 0, -190);
    ctx.quadraticCurveTo(58, -166, 50, -100); ctx.quadraticCurveTo(60, -58, 24, -36);
    ctx.lineTo(24, -12); ctx.lineTo(66, 2); ctx.lineTo(102, 42); ctx.lineTo(86, 94);
    ctx.lineTo(-86, 94); ctx.lineTo(-102, 42); ctx.lineTo(-66, 2); ctx.lineTo(-24, -12);
    ctx.lineTo(-24, -36); ctx.quadraticCurveTo(-60, -58, -50, -100); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = cyan;
    ctx.lineWidth = 2.1;
    glow(ctx, cyan, 18, 0.9);
    ctx.beginPath();
    ctx.moveTo(-50, -99); ctx.quadraticCurveTo(-57, -157, 0, -190);
    ctx.quadraticCurveTo(57, -157, 50, -99); ctx.quadraticCurveTo(48, -53, 23, -37);
    ctx.moveTo(-24, -13); ctx.lineTo(-66, 2); ctx.lineTo(-102, 42); ctx.lineTo(-86, 94);
    ctx.moveTo(24, -13); ctx.lineTo(66, 2); ctx.lineTo(102, 42); ctx.lineTo(86, 94);
    ctx.stroke();

    ctx.strokeStyle = white;
    ctx.lineWidth = 3;
    glow(ctx, cyan, 20, 0.98);
    ctx.beginPath(); ctx.moveTo(-34, -109); ctx.lineTo(-9, -116); ctx.lineTo(-22, -98); ctx.lineTo(-42, -97); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -109); ctx.lineTo(9, -116); ctx.lineTo(22, -98); ctx.lineTo(42, -97); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "rgba(154, 245, 255, .9)";
    ctx.fill();

    ctx.strokeStyle = blue;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.75;
    for (var line = -150; line <= 72; line += 14) {
      ctx.beginPath();
      ctx.moveTo(-48 + Math.abs(line + 75) * 0.09, line);
      ctx.quadraticCurveTo(0, line + 6, 48 - Math.abs(line + 75) * 0.09, line);
      ctx.stroke();
    }
    ctx.strokeStyle = cyan;
    ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(0, -178); ctx.lineTo(0, 88); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, -43); ctx.quadraticCurveTo(0, -24, 58, -43); ctx.stroke();

    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = COLORS.magenta;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -88, 82, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();

    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = white;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-105, scan); ctx.lineTo(105, scan); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawPlatform(ctx, cyan, blue, time, energy) {
    var glowPower = 0.3 + energy * 0.5;
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 2;
    glow(ctx, cyan, 20, glowPower + 0.35);
    ctx.beginPath(); ctx.ellipse(0, 176, 116 + energy * 6, 22, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(0, 180, 78, 12, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 162, 46, 8, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = "rgba(24, 179, 255, .18)";
    ctx.beginPath(); ctx.ellipse(0, 172, 58, 12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = COLORS.magenta;
    ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.arc(0, 172, 34 + Math.sin(time * 1.7) * 3, 0, TAU); ctx.stroke();
  }
})();
