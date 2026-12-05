const moon = document.getElementById("moon");
const ctx = moon.getContext("2d");
const phaseText = document.getElementById("phase");
const dateText = document.getElementById("date");
const illuminationText = document.getElementById("illumination");
const ageText = document.getElementById("moonAge");
const nextFullText = document.getElementById("nextFull");
const speedSelect = document.getElementById("speed");
const speedText = document.getElementById("speedText");
const cycle = 29.53059;
const newMoon = 2451550.1;
let simulatedTime = Date.now();
let lastTime = Date.now();
let speed = 1;
speedSelect.addEventListener("change", function() {
    speed = Number(speedSelect.value);
    if (speed === 1) {
        speedText.innerText = "Following real time";
    } else if (speed === 3600) {
        speedText.innerText = "1 hour passes every second";
    } else if (speed === 86400) {
        speedText.innerText = "1 day passes every second";
    } else if (speed === 172800) {
        speedText.innerText = "2 days pass every second";
    } else {
        speedText.innerText = "3 days pass every second";
    }
});
function getMoonAge(time) {
    const julianDate = time / 86400000 + 2440587.5;
    let age = (julianDate - newMoon) % cycle;
    if (age < 0) {
        age += cycle;
    }
    return age;
}
function getPhase(age) {
    if (age < 1.85) {
        return "New Moon";
    } else if (age < 5.53) {
        return "Waxing Crescent";
    } else if (age < 9.22) {
        return "First Quarter";
    } else if (age < 12.91) {
        return "Waxing Gibbous";
    } else if (age < 16.61) {
        return "Full Moon";
    } else if (age < 20.30) {
        return "Waning Gibbous";
    } else if (age < 23.99) {
        return "Last Quarter";
    } else {
        return "Waning Crescent";
    }
}
function drawMoon(age) {
    const size = 400;
    const center = 200;
    const radius = 145;
    const angle = age / cycle * Math.PI * 2;
    const sunX = Math.sin(angle);
    const sunZ = -Math.cos(angle);
    const image = ctx.createImageData(size, size);
    const pixels = image.data;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const dx = (x - center) / radius;
            const dy = (y - center) / radius;
            const distance = dx * dx + dy * dy;
            if (distance <= 1) {
                const z = Math.sqrt(1 - distance);
                const light = dx * sunX + z * sunZ;
                const brightness = Math.max(0, light);
                const surface = 0.65 + z * 0.35;
                const dark = 0.10 + z * 0.10;
                const value = (
                    dark * (1 - brightness) +
                    brightness * surface
                );
                const index = (y * size + x) * 4;
                pixels[index] = 40 + value * 215;
                pixels[index + 1] = 48 + value * 207;
                pixels[index + 2] = 70 + value * 180;
                pixels[index + 3] = 255;
            }
        }
    }
    ctx.clearRect(0, 0, size, size);
    ctx.putImageData(image, 0, 0);
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 245, 220, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
}
function updateMoon() {
    const age = getMoonAge(simulatedTime);
    const illumination =
        (1 - Math.cos(2 * Math.PI * age / cycle)) / 2;
    const phase = getPhase(age);
    let nextFull = 14.765 - age;
    if (nextFull < 0) {
        nextFull += cycle;
    }
    phaseText.innerText = phase;
    dateText.innerText =
        new Date(simulatedTime).toLocaleString();
    illuminationText.innerText =
        Math.round(illumination * 100) + "%";
    ageText.innerText =
        age.toFixed(1) + " days";
    nextFullText.innerText =
        nextFull.toFixed(1) + " days";
    drawMoon(age);
}
function animate() {
    const currentTime = Date.now();
    const difference = currentTime - lastTime;
    simulatedTime += difference * speed;
    lastTime = currentTime;
    updateMoon();
    requestAnimationFrame(animate);
}
updateMoon();
animate();