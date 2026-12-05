const palettes = [
  [['FCD1F5','Mini Pink'],['EFBBF0','Plum'],['B795E4','Wisteria'],['97A5EE','Vista Blue'],['95DFF2','Photo Blue']],
  [['B7EDF7','Pale Photo Blue'],['B4DAF9','Ukrainian Blue'],['FED8EC','Blush Pink'],['FBB1D3','Lavender Pink'],['FFF1C2','Lemon Chiffon']],
  [['9BF6FF','Electric Blue'],['CAFFBF','Tea Green'],['FDFFB6','Cream'],['FFD6A5','Sunset'],['FFADAD','Melon']],
  [['EFFFDF','Nyanza'],['CEFFC4','Pale Tea Green'],['B3F9FF','Celeste'],['B9D4FF','Blue Periwinkle'],['FFD1FF','Pink Lavender']],
  [['F770E5','Violet'],['FF8ECC','Persian Pink'],['FFAEB0','Soft Melon'],['FFCB97','Peach'],['FFE791','Jasmine']],
  [['FFD000','Jonquil'],['F9DC5C','Naples Yellow'],['FAE588','Soft Jasmine'],['FCEFB4','Vanilla'],['FDF8E1','Cornsilk']],
  [['EFEFEF','Anti-flash White'],['B1E6F3','Ice Blue'],['72DDF7','Sky Blue'],['79B8F4','Argentinian Blue'],['8093F1','Deep Vista Blue']],
  [['EEEAFD','Pale Lavender'],['D8CAF6','Lavender Periwinkle'],['C2A9EF','Soft Wisteria'],['AC88E8','Floral Lavender'],['9667E0','Amethyst']],
  [['FFAAFF','Mauve'],['FDFFB6','Cream'],['B2FFA3','Light Green'],['94F6FF','Ice Electric Blue'],['7FB0FF','Jordy Blue']]
];

export const assessmentPalettes = palettes.flat();
export const assessmentScenes = {"choice":"Answer selection","time":"Timed assessment","adapt":"Adaptive pathways","sequence":"Question sequence","skills":"Skill coverage","feedback":"Marking and feedback","compare":"Answer comparison","scores":"Score distribution","review":"Spaced repetition","submit":"Submission complete"};
export const defaultAccent = "#F770E5";
export const defaultAssessmentScene = "skills";

export function mountAssessmentArt(art) {
    const context = art.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stageWidth = 480, stageHeight = 360, fullTurn = Math.PI * 2;
    const scenes = {
      choice: { seconds: 7, draw: drawChoice, description: 'A marker moves between three choices on a question card.' },
      time: { seconds: 8, draw: drawClock, description: 'A sweeping timer surrounds an unfinished assessment.' },
      adapt: { seconds: 8, draw: drawPathway, description: 'One response lights a route through a branching set of questions.' },
      sequence: { seconds: 7.5, draw: drawSequence, description: 'Question cards pass forward in sequence, one card at a time.' },
      skills: { seconds: 8, draw: drawSkills, description: 'A six-part web expands and contracts as different skills take focus.' },
      feedback: { seconds: 7, draw: drawFeedback, description: 'A review line travels down an answer sheet and leaves feedback marks.' },
      compare: { seconds: 7, draw: drawComparison, description: 'Two answers move closer while corresponding responses line up.' },
      scores: { seconds: 8, draw: drawDistribution, description: 'A series of bars changes shape to suggest a range of assessment scores.' },
      review: { seconds: 9, draw: drawRecall, description: 'Recall pulses move across four study cards at different intervals.' },
      submit: { seconds: 7, draw: drawSubmission, description: 'A completed answer sheet settles into place and releases a ring of confirmation marks.' },
    };
    let mode = "light";
    let scene = defaultAssessmentScene;
    let paint, elapsed = .68, frame = 0, lastFrame = null;
    let shouldPlay = true, visible = true;
    const running = () => shouldPlay && visible;

    function makePaint(hex) {
      const dark = mode === 'dark';
      return {
        dark,
        tone: '#' + hex,
        accent: mix(hex, dark ? 'F8F4FD' : '182735', dark ? .79 : .56),
        ink: mix(hex, dark ? 'FFFFFF' : '172637', dark ? .38 : .21),
        paper: mix(hex, dark ? '101726' : 'FFFFFF', dark ? .17 : .07),
        soft: mix(hex, dark ? '172035' : 'FFFFFF', dark ? .31 : .24),
        line: mix(hex, dark ? '131A2A' : '343E54', dark ? .39 : .63),
        onAccent: dark ? '#172131' : '#ffffff',
      };
    }

    function mix(first, second, amount) {
      const channels = [0, 2, 4].map(index => {
        const from = Number.parseInt(first.slice(index, index + 2), 16);
        const to = Number.parseInt(second.slice(index, index + 2), 16);
        return Math.round(from * amount + to * (1 - amount)).toString(16).padStart(2, '0');
      });
      return '#' + channels.join('');
    }

    function drawFrame() {
      if (!context || !paint) return;
      const scale = Math.min(art.width / stageWidth, art.height / stageHeight);
      const x = (art.width - stageWidth * scale) / 2;
      const y = (art.height - stageHeight * scale) / 2;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, art.width, art.height);
      context.setTransform(scale, 0, 0, scale, x, y);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      const selected = scenes[scene];
      selected.draw(elapsed % selected.seconds / selected.seconds);
    }

    function resizeArt() {
      const width = art.clientWidth;
      const height = art.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      art.width = Math.round(width * density);
      art.height = Math.round(height * density);
      drawFrame();
    }

    function updateClock() {
      if (running() && !reduced.matches && !document.hidden && context) {
        if (!frame) frame = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = null;
      }
    }

    function animate(time) {
      frame = 0;
      if (lastFrame !== null) elapsed += Math.min(time - lastFrame, 68) / 1000;
      lastFrame = time;
      drawFrame();
      updateClock();
    }

    function box(x, y, width, height, radius, fill, border) {
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      if (fill) {
        context.fillStyle = fill;
        context.fill();
      }
      if (border) {
        context.strokeStyle = border;
        context.lineWidth = 1.4;
        context.stroke();
      }
    }

    function line(points, color, width = 2, dash = []) {
      context.beginPath();
      context.moveTo(...points[0]);
      points.slice(1).forEach(point => context.lineTo(...point));
      context.strokeStyle = color;
      context.lineWidth = width;
      context.setLineDash(dash);
      context.stroke();
      context.setLineDash([]);
    }

    function ring(x, y, radius, color, width = 1.6, start = 0, end = fullTurn) {
      context.beginPath();
      context.arc(x, y, radius, start, end);
      context.strokeStyle = color;
      context.lineWidth = width;
      context.stroke();
    }

    function dot(x, y, radius, color) {
      context.beginPath();
      context.arc(x, y, radius, 0, fullTurn);
      context.fillStyle = color;
      context.fill();
    }

    function polar(x, y, radius, angle) {
      return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
    }

    function lerp(a, b, percent) {
      return a + (b - a) * percent;
    }

    function wave(phase) {
      return .5 - .5 * Math.cos(fullTurn * phase);
    }

    function limit(value) {
      return Math.max(0, Math.min(1, value));
    }

    function ease(value) {
      const bounded = limit(value);
      return bounded * bounded * (3 - 2 * bounded);
    }

    function check(x, y, size, color) {
      line([[x - size * .55, y], [x - size * .16, y + size * .40], [x + size * .58, y - size * .43]], color, Math.max(2, size * .16));
    }

    function questionRows(x, y, widths, color = paint.line) {
      widths.forEach((width, index) => box(x, y + index * 15, width, 5, 2.5, color));
    }

    function drawChoice(t) {
      const progress = wave(t);
      const marker = lerp(164, 258, progress);
      box(112, 78, 282, 209, 20, paint.soft, paint.line);
      box(86, 62, 286, 237, 21, paint.paper, paint.line);
      dot(112, 97, 6, paint.accent);
      questionRows(128, 91, [117, 79]);
      [164, 211, 258].forEach((y, index) => {
        const selected = Math.abs(marker - y) < 24;
        box(112, y - 17, 236, 35, 9, selected ? paint.soft : null, selected ? paint.accent : paint.line);
        ring(130, y, 6, selected ? paint.accent : paint.line, 1.7);
        box(149, y - 2, [107, 83, 121][index], 4, 2, paint.line);
        if (selected) check(327, y, 8, paint.accent);
      });
      dot(130, marker, 4.1, paint.accent);
      ring(130, marker, 10, paint.accent, 1.15);
    }

    function drawClock(t) {
      const centerX = 238;
      const centerY = 176;
      const start = -Math.PI / 2;
      const progress = .16 + wave(t) * .76;
      const hand = start + fullTurn * progress;
      ring(centerX, centerY, 112, paint.line, 13);
      ring(centerX, centerY, 112, paint.accent, 13, start, hand);
      for (let index = 0; index < 24; index++) {
        const angle = start + index * fullTurn / 24;
        line([polar(centerX, centerY, index % 6 === 0 ? 131 : 135, angle), polar(centerX, centerY, 140, angle)], paint.line, index % 6 === 0 ? 2.6 : 1.2);
      }
      box(191, 121, 94, 111, 13, paint.paper, paint.line);
      questionRows(209, 143, [49, 36, 48]);
      box(209, 201, 50, 9, 4.5, paint.soft);
      box(209, 201, 50 * progress, 9, 4.5, paint.accent);
      dot(...polar(centerX, centerY, 112, hand), 7, paint.ink);
    }

    function drawPathway(t) {
      const paths = [
        [[75, 178], [164, 110], [259, 131], [373, 87]],
        [[75, 178], [164, 110], [259, 131], [373, 159]],
        [[75, 178], [164, 245], [259, 221], [373, 159]],
        [[75, 178], [164, 245], [259, 221], [373, 249]],
      ];
      const active = Math.floor(t * paths.length);
      const travel = (t * paths.length - active) * 3;
      for (const path of paths) line(path, paint.line, 2, [4, 7]);
      line(paths[active], paint.accent, 3.5);
      for (const [x, y] of paths.flat()) {
        box(x - 13, y - 13, 26, 26, 8, paint.paper, paint.line);
        dot(x, y, 4, paint.line);
      }
      paths[active].forEach(([x, y], index) => {
        if (index <= travel + 1) {
          box(x - 13, y - 13, 26, 26, 8, paint.accent);
          if (index === 3) check(x, y, 8, paint.onAccent);
          else dot(x, y, 3.3, paint.onAccent);
        }
      });
      const edge = Math.min(2, Math.floor(travel));
      const [first, last] = paths[active].slice(edge, edge + 2);
      const offset = ease(travel - edge);
      dot(lerp(first[0], last[0], offset), lerp(first[1], last[1], offset), 5.7, paint.ink);
    }

    function drawSequence(t) {
      for (let index = 3; index >= 0; index--) {
        const slide = (t + index / 4) % 1;
        const x = lerp(99, 327, ease(slide));
        const y = 177 + 26 * Math.cos(slide * fullTurn);
        const alpha = .24 + Math.sin(Math.PI * slide) * .76;
        context.save();
        context.globalAlpha = alpha;
        context.translate(x, y);
        context.rotate(lerp(-.24, .24, slide));
        box(-56, -73, 112, 146, 15, paint.paper, paint.line);
        box(-36, -51, 22, 12, 4, paint.accent);
        questionRows(-36, -26, [65, 48, 62]);
        box(-36, 36, 72, 14, 6, paint.soft);
        box(-31, 41, 34, 4, 2, paint.accent);
        context.restore();
      }
      line([[149, 282], [293, 282]], paint.line, 1.5);
      [149, 197, 245, 293].forEach((x, index) => dot(x, 282, 4, index === Math.floor(t * 4) ? paint.accent : paint.line));
    }

    function drawSkills(t) {
      const x = 237;
      const y = 177;
      const angles = Array.from({ length: 6 }, (_, index) => index * fullTurn / 6 - Math.PI / 2);
      [37, 70, 104, 130].forEach(radius => {
        const vertices = angles.map(angle => polar(x, y, radius, angle));
        line([...vertices, vertices[0]], paint.line, 1.2);
      });
      angles.forEach((angle, index) => {
        const endpoint = polar(x, y, 130, angle);
        line([[x, y], endpoint], paint.line, 1.05);
        dot(...endpoint, 4 + 2 * wave(t + index * .14), paint.accent);
      });
      const lengths = [95, 88, 67, 115, 71, 102];
      const contour = angles.map((angle, index) => polar(x, y, lengths[index] + Math.sin(fullTurn * t + index * .96) * 15, angle));
      context.save();
      context.globalAlpha = .35;
      context.beginPath();
      context.moveTo(...contour[0]);
      contour.slice(1).forEach(point => context.lineTo(...point));
      context.closePath();
      context.fillStyle = paint.accent;
      context.fill();
      context.restore();
      line([...contour, contour[0]], paint.accent, 3.5);
      contour.forEach(point => dot(...point, 5.2, paint.ink));
    }

    function drawFeedback(t) {
      const scanner = lerp(116, 256, wave(t));
      box(120, 52, 234, 253, 17, paint.paper, paint.line);
      box(144, 76, 81, 8, 4, paint.accent);
      for (let index = 0; index < 5; index++) {
        const y = 120 + 33 * index;
        const reviewed = y < scanner + 5;
        questionRows(145, y - 5, [101 - index % 3 * 13], paint.ink);
        box(145, y + 9, 61 - index % 2 * 11, 3, 1.5, paint.line);
        if (reviewed) {
          dot(323, y, 9, paint.accent);
          check(323, y, 6.5, paint.onAccent);
        } else {
          ring(323, y, 7.5, paint.line);
        }
      }
      context.save();
      context.globalAlpha = .58;
      box(108, scanner - 13, 258, 26, 8, paint.soft);
      context.restore();
      line([[105, scanner], [370, scanner]], paint.accent, 2);
      dot(370, scanner, 4, paint.accent);
    }

    function drawComparison(t) {
      const aligned = wave(t);
      const positions = [lerp(44, 67, aligned), lerp(276, 251, aligned)];
      positions.forEach((x, index) => {
        const y = index ? lerp(107, 77, aligned) : 77;
        box(x, y, 159, 187, 17, paint.paper, paint.line);
        box(x + 22, y + 22, 48, 7, 3.5, paint.accent);
        for (let row = 0; row < 4; row++) {
          const bandY = y + 53 + row * 28;
          box(x + 21, bandY, 117, 20, 5, paint.soft);
          box(x + 32, bandY + 8, [57, 67, 41, 59][row] + (index ? 13 * (1 - aligned) : 0), 4, 2, row === 2 ? paint.accent : paint.line);
        }
      });
      const left = positions[0] + 159;
      const right = positions[1];
      line([[left, 198], [right, 198]], paint.accent, 2, [3, 5]);
      dot((left + right) / 2, 198, 8 + aligned * 4, paint.accent);
      check((left + right) / 2, 198, 6.5, paint.onAccent);
    }

    function drawDistribution(t) {
      const base = 260;
      box(65, 68, 339, 225, 20, paint.paper, paint.line);
      [112, 159, 207, base].forEach(y => line([[97, y], [374, y]], paint.line, 1, [3, 7]));
      [37, 65, 101, 137, 145, 106, 72, 42].forEach((height, index) => {
        const scaled = height * (.72 + .28 * wave(t + index * .11));
        box(106 + index * 33, base - scaled, 20, scaled, 5, index > 2 && index < 6 ? paint.accent : paint.soft);
      });
      line([[101, base + 10], [374, base + 10]], paint.line, 1.6);
      const markerX = 109 + 235 * wave(t);
      dot(markerX, base + 10, 5.4, paint.ink);
    }

    function drawRecall(t) {
      const stops = [78, 170, 263, 355];
      line([[stops[0], 237], [stops[3], 237]], paint.line, 2, [4, 6]);
      stops.forEach((x, index) => {
        const age = (t + 1 - index * .20) % 1;
        const energy = Math.sin(Math.PI * wave(age));
        const lift = 29 * energy;
        box(x - 33, 136 - lift, 66, 75, 13, paint.paper, paint.line);
        questionRows(x - 19, 155 - lift, [30, 38, 25], energy > .55 ? paint.accent : paint.line);
        ring(x, 237, 6 + 12 * energy, paint.line, 1.3);
        dot(x, 237, 4.5 + 3 * energy, paint.accent);
      });
      const pulse = stops[0] + (stops[3] - stops[0]) * wave(t);
      dot(pulse, 237, 5, paint.ink);
    }

    function drawSubmission(t) {
      const progress = wave(t);
      const y = lerp(178, 147, progress);
      const burst = ease((progress - .25) / .75);
      for (let index = 0; index < 14; index++) {
        const angle = fullTurn * index / 14 + t * .4;
        const start = polar(237, 173, 90 + 34 * burst, angle);
        const end = polar(237, 173, 98 + 43 * burst, angle);
        line([start, end], index % 3 === 0 ? paint.accent : paint.line, index % 3 === 0 ? 3.1 : 1.4);
      }
      box(155, 173, 164, 86, 15, paint.soft, paint.line);
      box(179, y - 80, 115, 150, 14, paint.paper, paint.line);
      questionRows(201, y - 51, [49, 64, 46]);
      dot(236, y + 17, 23, paint.accent);
      check(236, y + 17, 15, paint.onAccent);
      line([[168, 246], [308, 246]], paint.accent, 2);
    }

    const size = new ResizeObserver(resizeArt);
    const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updateClock();
    });
    size.observe(art);
    visibility.observe(art);
    reduced.addEventListener("change", updateClock);
    document.addEventListener("visibilitychange", updateClock);

    return {
        update(options) {
            if (scene !== options.scene) elapsed = .68;
            scene = Object.hasOwn(scenes, options.scene) ? options.scene : defaultAssessmentScene;
            const accent = /^#[a-f0-9]{6}$/i.test(options.accent) ? options.accent : defaultAccent;
            mode = options.mode === "dark" ? "dark" : "light";
            shouldPlay = options.playing !== false;
            paint = makePaint(accent.slice(1));
            art.setAttribute("aria-label", assessmentScenes[scene] + ". " + scenes[scene].description);
            drawFrame();
            updateClock();
        },
        destroy() {
            cancelAnimationFrame(frame);
            size.disconnect();
            visibility.disconnect();
            reduced.removeEventListener("change", updateClock);
            document.removeEventListener("visibilitychange", updateClock);
        },
    };
}
