const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const text = "My Love";
const fontSize = 20; 
let columns = Math.floor(canvas.width / (fontSize * text.length)); 
let drops = new Array(columns).fill(0);

function drawMatrixBackground() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < columns; i++) {
    let x = i * fontSize * text.length;
    let y = drops[i] * fontSize;

    const areaLeft = x;
    const areaRight = x + fontSize * text.length;
    const areaTop = y - fontSize;
    const areaBottom = y;

    let nearbyParticles = particlesArray.filter(p => {
      return (
        p.x > areaLeft &&
        p.x < areaRight &&
        p.y > areaTop &&
        p.y < areaBottom
      );
    });

    let dynamicFontSize = fontSize;
    if (nearbyParticles.length > 15) {
      dynamicFontSize = fontSize * 0.5;  
    } else if (nearbyParticles.length > 8) {
      dynamicFontSize = fontSize * 0.7;  
    }

    ctx.fillStyle = "rgba(243, 7, 125, 1)";
    ctx.font = `${dynamicFontSize}px monospace`;
    ctx.fillText(text, x, y);

    if (y > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }

    drops[i]++;
  }
}

let particlesArray = [];

const heartShape = (baseX, baseY, size) => {
  return {
    baseX,
    baseY,
    x: baseX,
    y: baseY,
    size,
    angle: Math.random() * Math.PI * 2,
    radius: Math.random() * 5,
    speed: 0.01 + Math.random() * 0.01,
    update() {
      this.angle += this.speed;
      let returnSpeed = meteoro.active ? 0.04 : 0.1;
      this.x += (this.baseX - this.x) * returnSpeed;
      this.y += (this.baseY - this.y) * returnSpeed;
      this.x += Math.cos(this.angle) * this.radius * 0.1;
      this.y += Math.sin(this.angle) * this.radius * 0.1;
    },
    draw() {
      ctx.beginPath();
      ctx.fillStyle = "red";
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  };
};

function generateHeartParticles() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const scale = 17;

  function isInHeart(x, y) {
    const nx = x / 12;
    const ny = y / 12;
    return Math.pow(nx * nx + ny * ny -1, 3) - nx * nx * ny * ny * ny <= 0;
  }

  for (let y = -16; y <= 16; y += 0.2) {
    for (let x = -16; x <= 16; x += 0.2) {
      if (isInHeart(x, y)) {
        const posX = centerX + x * scale;
        const posY = centerY - y * scale;
        particlesArray.push(heartShape(posX, posY, 1));
      }
    }
  }
}

let meteoro = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: 150,
  active: false,
  timer: 0
};

function launchMeteoro() {
  const side = Math.floor(Math.random() * 4);
  switch (side) {
    case 0: 
      meteoro.x = Math.random() * canvas.width;
      meteoro.y = -20;
      break;
    case 1: 
      meteoro.x = Math.random() * canvas.width;
      meteoro.y = canvas.height + 20;
      break;
    case 2: 
      meteoro.x = -20;
      meteoro.y = Math.random() * canvas.height;
      break;
    case 3: 
      meteoro.x = canvas.width + 20;
      meteoro.y = Math.random() * canvas.height;
      break;
  }

  const angle = Math.atan2(canvas.height / 1 - meteoro.y, canvas.width / 2 - meteoro.x);
  meteoro.vx = Math.cos(angle) * 8;
  meteoro.vy = Math.sin(angle) * 8;
  meteoro.active = true;
  meteoro.timer = 0;
}

function animate() {
  drawMatrixBackground();

  if (meteoro.active) {
    meteoro.x += meteoro.vx;
    meteoro.y += meteoro.vy;
    meteoro.timer++;

    ctx.beginPath();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "white";
    ctx.arc(meteoro.x, meteoro.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (
      meteoro.x < -50 || meteoro.x > canvas.width + 50 ||
      meteoro.y < -50 || meteoro.y > canvas.height + 50
    ) {
      meteoro.active = false;
      setTimeout(launchMeteoro, 1000);
    }
  }

  particlesArray.forEach((p) => {
    if (meteoro.active) {
      const dx = p.x - meteoro.x;
      const dy = p.y - meteoro.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < meteoro.radius) {
        const force = (meteoro.radius - dist) / meteoro.radius;
        const angle = Math.atan2(dy, dx);
        p.x += Math.cos(angle) * force * 10;
        p.y += Math.sin(angle) * force * 10;
      }
    }
    p.update();
    p.draw();
  });

  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  columns = Math.floor(canvas.width / (fontSize * text.length));
  drops = new Array(columns).fill(0);
  particlesArray = [];
  generateHeartParticles();
});

generateHeartParticles();
launchMeteoro();
animate();

// Envelope click
const envelopeContainer = document.getElementById('envelope');
const envelopeBox = envelopeContainer.querySelector('.envelope');

envelopeContainer.addEventListener('click', () => {
  envelopeBox.classList.toggle('open');
  envelopeContainer.classList.toggle('open');
});

// === Upload, Prévia e Download ===
let imageBase64 = ''; // Armazena a imagem em base64 para download

const imageUpload = document.getElementById('imageUpload');
const loadImageBtn = document.getElementById('loadImageBtn');
const downloadBtn = document.getElementById('downloadBtn');
const customImage = document.getElementById('customImage');
const previewImage = document.getElementById('previewImage');

loadImageBtn.addEventListener('click', () => {
  if (imageUpload.files.length > 0) {
    const file = imageUpload.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      customImage.src = base64; // Atualiza a imagem no envelope
      previewImage.src = base64; // Atualiza a prévia
      imageBase64 = base64; // Armazena para download
      alert('Imagem carregada com sucesso! Veja a prévia acima e abra o envelope.');
    };
    reader.readAsDataURL(file);
  } else {
    alert('Selecione uma imagem primeiro!');
  }
});

downloadBtn.addEventListener('click', () => {
  if (!imageBase64) {
    alert('Carregue uma imagem antes de baixar!');
    return;
  }

  // CSS completo para embutir no HTML baixado
  const cssContent = `
body {
  margin: 0;
  overflow: hidden;
  background-color: black;
}

#heartCanvas {
  position: absolute;
  top: 0;
  left: 0;
}

.envelope-container {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 120px;
  height: 80px;
  cursor: pointer;
  z-index: 5;
  transition: all 0.8s ease;
}

.envelope {
  width: 100%;
  height: 100%;
  background: #ca1b64;
  position: relative;
  border-radius: 5px;
  overflow: hidden;
  transition: all 0.8s ease;
  box-shadow: 0 0 10px rgba(173, 13, 160, 0.6);
  transform-style: preserve-3d;
}

.envelope .flap {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  border-left: 60px solid transparent;
  border-right: 60px solid transparent;
  border-bottom: 40px solid #f14ed6;
  transform-origin: top;
  transition: transform 0.8s ease;
  z-index: 2;
}

.envelope .letter {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  height: 100%; 
  background: #f14ed6;
  transition: top 0.8s ease;
  overflow-y: auto;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 20px;
  box-sizing: border-box;
}

.envelope .letter .content {
  display: flex;
  flex-direction: row;
  gap: 20px;
  width: 100%;
  align-items: flex-start;
  justify-content: flex-start;
}

.envelope .letter img {
  max-width: 35%;
  max-height: 60vh;
  border-radius: 12px;
  box-shadow: 0 0 12px rgba(243, 7, 125, 0.6);
  flex-shrink: 0;
}

.envelope .letter p {
  flex: 1;
  font-size: 22px;
  line-height: 1.8;
  text-align: left;
  white-space: pre-line;
  font-family: 'Dancing Script', cursive;
  background: rgba(248, 56, 232, 0.226);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 0 15px rgba(250, 23, 137, 0.4);
  border: 1px solid rgba(243, 7, 125, 0.3);
  animation: fadeInText 2s ease-in-out;
  overflow-y: auto;
}

@keyframes fadeInText {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.envelope.open {
  width: 80vw;
  height: 80vh;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(1);
  box-shadow: 0 0 25px rgba(245, 59, 214, 0.9);
  border-radius: 10px;
}

.envelope.open .flap {
  transform: rotateX(180deg);
}

.envelope.open .letter {
  top: 0; 
}

.envelope .letter::-webkit-scrollbar {
  width: 10px;
}

.envelope .letter::-webkit-scrollbar-track {
  background: rgba(241, 78, 214, 0.2);
  border-radius: 10px;
}

.envelope .letter::-webkit-scrollbar-thumb {
  background: #f14ed6;
  border-radius: 10px;
}

.envelope .letter::-webkit-scrollbar-thumb:hover {
  background: #ca1b64;
}
  `;

  // JS completo para o arquivo offline (sem upload/download/prévia)
  const jsContent = `
const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const text = "My Love";
const fontSize = 20; 
let columns = Math.floor(canvas.width / (fontSize * text.length)); 
let drops = new Array(columns).fill(0);

function drawMatrixBackground() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < columns; i++) {
    let x = i * fontSize * text.length;
    let y = drops[i] * fontSize;

    const areaLeft = x;
    const areaRight = x + fontSize * text.length;
    const areaTop = y - fontSize;
    const areaBottom = y;

    let nearbyParticles = particlesArray.filter(p => {
      return (
        p.x > areaLeft &&
        p.x < areaRight &&
        p.y > areaTop &&
        p.y < areaBottom
      );
    });

    let dynamicFontSize = fontSize;
    if (nearbyParticles.length > 15) {
      dynamicFontSize = fontSize * 0.5;  
    } else if (nearbyParticles.length > 8) {
      dynamicFontSize = fontSize * 0.7;  
    }

    ctx.fillStyle = "rgba(243, 7, 125, 1)";
    ctx.font = \`\${dynamicFontSize}px monospace\`;
    ctx.fillText(text, x, y);

    if (y > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }

    drops[i]++;
  }
}

let particlesArray = [];

const heartShape = (baseX, baseY, size) => {
  return {
    baseX,
    baseY,
    x: baseX,
    y: baseY,
    size,
    angle: Math.random() * Math.PI * 2,
    radius: Math.random() * 5,
    speed: 0.01 + Math.random() * 0.01,
    update() {
      this.angle += this.speed;
      let returnSpeed = meteoro.active ? 0.04 : 0.1;
      this.x += (this.baseX - this.x) * returnSpeed;
      this.y += (this.baseY - this.y) * returnSpeed;
      this.x += Math.cos(this.angle) * this.radius * 0.1;
      this.y += Math.sin(this.angle) * this.radius * 0.1;
    },
    draw() {
      ctx.beginPath();
      ctx.fillStyle = "red";
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  };
};

function generateHeartParticles() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const scale = 17;

  function isInHeart(x, y) {
    const nx = x / 12;
    const ny = y / 12;
    return Math.pow(nx * nx + ny * ny -1, 3) - nx * nx * ny * ny * ny <= 0;
  }

  for (let y = -16; y <= 16; y += 0.2) {
    for (let x = -16; x <= 16; x += 0.2) {
      if (isInHeart(x, y)) {
        const posX = centerX + x * scale;
        const posY = centerY - y * scale;
        particlesArray.push(heartShape(posX, posY, 1));
      }
    }
  }
}

let meteoro = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: 150,
  active: false,
  timer: 0
};

function launchMeteoro() {
  const side = Math.floor(Math.random() * 4);
  switch (side) {
    case 0: 
      meteoro.x = Math.random() * canvas.width;
      meteoro.y = -20;
      break;
    case 1: 
      meteoro.x = Math.random() * canvas.width;
      meteoro.y = canvas.height + 20;
      break;
    case 2: 
      meteoro.x = -20;
      meteoro.y = Math.random() * canvas.height;
      break;
    case 3: 
      meteoro.x = canvas.width + 20;
      meteoro.y = Math.random() * canvas.height;
      break;
  }

  const angle = Math.atan2(canvas.height / 1 - meteoro.y, canvas.width / 2 - meteoro.x);
  meteoro.vx = Math.cos(angle) * 8;
  meteoro.vy = Math.sin(angle) * 8;
  meteoro.active = true;
  meteoro.timer = 0;
}

function animate() {
  drawMatrixBackground();

  if (meteoro.active) {
    meteoro.x += meteoro.vx;
    meteoro.y += meteoro.vy;
    meteoro.timer++;

    ctx.beginPath();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "white";
    ctx.arc(meteoro.x, meteoro.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (
      meteoro.x < -50 || meteoro.x > canvas.width + 50 ||
      meteoro.y < -50 || meteoro.y > canvas.height + 50
    ) {
      meteoro.active = false;
      setTimeout(launchMeteoro, 1000);
    }
  }

  particlesArray.forEach((p) => {
    if (meteoro.active) {
      const dx = p.x - meteoro.x;
      const dy = p.y - meteoro.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < meteoro.radius) {
        const force = (meteoro.radius - dist) / meteoro.radius;
        const angle = Math.atan2(dy, dx);
        p.x += Math.cos(angle) * force * 10;
        p.y += Math.sin(angle) * force * 10;
      }
    }
    p.update();
    p.draw();
  });

  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  columns = Math.floor(canvas.width / (fontSize * text.length));
  drops = new Array(columns).fill(0);
  particlesArray = [];
  generateHeartParticles();
});

generateHeartParticles();
launchMeteoro();
animate();

const envelopeContainer = document.getElementById('envelope');
const envelopeBox = envelopeContainer.querySelector('.envelope');

envelopeContainer.addEventListener('click', () => {
  envelopeBox.classList.toggle('open');
  envelopeContainer.classList.toggle('open');
});
  `;

  // HTML gerado para download (sem controles de upload/download/prévia)
  const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Envelope Interativo</title>
  <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600&display=swap" rel="stylesheet">
  <style>${cssContent}</style>
</head>
<body>
  <canvas id="heartCanvas"></canvas>

  <div class="envelope-container" id="envelope">
    <div class="envelope">
      <div class="flap"></div>
      <div class="letter">
        <div class="content">
          <img src="${imageBase64}" alt="Foto personalizada">
          <p>
     Acordei com sono e café sem açúcar,  
     mas lembrei do teu riso — ficou tudo mais justo.  
     A fila do banco me parecia tortura,  
     mas pensei no teu abraço e passou a fissura.  
     Queimar o arroz é meu dom escondido,  
     mas contigo até miojo tem gosto querido.  
     O Wi-Fi cai, a TV trava, o chuveiro esquenta e esfria,  
     mas se tu tá do lado, até vira poesia.  
     E quando a roupa some no varal voador,  
     ou quando a pizza chega fria do entregador,  
     eu rio sozinho, achando até bonito,  
     porque viver contigo é meu caos favorito.
          </p>
        </div>
      </div>
    </div>
  </div>

  <script>${jsContent}</script>
</body>
</html>
  `;

  // Cria o blob e download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'envelope-offline.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});