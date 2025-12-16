const socket = io();
const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
canvas.width = 400;
canvas.height = 400;
const radius = 200;

let players = [];
let rotation = 0;

socket.on("players", data => {
  players = data;
  drawWheel();
});

document.getElementById("spinBtn").addEventListener("click", () => {
  socket.emit("spin");
});

socket.on("spinResult", data => {
  gsap.to(canvas, {
    rotation: rotation + data.rotation,
    duration: 5,
    ease: "power4.out",
    onComplete: () => {
      rotation += data.rotation;
      const winner = getWinnerByAngle(rotation);
      document.getElementById("result").textContent = "Победитель: " + winner.name;
    }
  });
});

function getWinnerByAngle(totalRotation) {
  const angle = (360 - (totalRotation % 360)) % 360;
  const totalScore = players.reduce((s, p) => s + p.score, 0);
  let acc = 0;

  for (let i = 0; i < players.length; i++) {
    const segAngle = 360 * players[i].score / totalScore;
    if (angle >= acc && angle < acc + segAngle) {
      return players[i];
    }
    acc += segAngle;
  }
  return players[players.length - 1]; // fallback
}

function drawWheel() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const totalScore = players.reduce((s, p) => s + p.score, 0);
  let startDegTop = -90; // start at the top

  for (let i = 0; i < players.length; i++) {
    const segDeg = 360 * players[i].score / totalScore;
    const endDegTop = startDegTop + segDeg;

    // sector (convert degrees to radians)
    ctx.beginPath();
    ctx.moveTo(radius, radius);
    ctx.arc(
      radius, radius, radius,
      (startDegTop * Math.PI) / 180,
      (endDegTop * Math.PI) / 180
    );
    ctx.fillStyle = i % 2 === 0 ? "#f9c74f" : "#90be6d";
    ctx.fill();
    ctx.stroke();

    // label at segment center (still using top-based degrees)
    ctx.save();
    ctx.translate(radius, radius);
    ctx.rotate(((startDegTop + segDeg / 2) * Math.PI) / 180);
    ctx.textAlign = "right";
    ctx.fillStyle = "#111";
    ctx.font = "16px Arial";
    ctx.fillText(`${players[i].name} (${players[i].score})`, radius - 10, 5);
    ctx.restore();

    startDegTop = endDegTop;
  }
}

