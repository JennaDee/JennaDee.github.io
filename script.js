
const canvas = document.getElementById('portraitCanvas');
const ctx = canvas.getContext('2d');
const imageElement = document.getElementById('sourceImage');

const mouse = {
    x: null,
    y: null,
    radius: 180
};

// --- CUSTOMIZE PADDING & BACKGROUND HERE ---
const paddingLeft = 80;
const paddingRight = 80;
const paddingTop = 0;
const paddingBottom = 0;
const backgroundColor = '#121212';
const imageScale = 0.99; //edit this for image size


window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
});

window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

class Particle {
    constructor(x, y, brightness) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.vx = 0;
        this.vy = 0;
        this.brightness = brightness;

        const asciiChars = '....:=*-,..';
        let charIndex = Math.floor((brightness / 255) * (asciiChars.length - 1));
        this.char = asciiChars[charIndex];

        this.baseFontSize = 8;
        this.fontSize = this.baseFontSize;
    }

    draw() {
        ctx.font = `${Math.floor(this.fontSize)}px monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.char, this.x, this.y);
    }

    update() {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (mouse.x !== null && distance < mouse.radius) {
            let power = (mouse.radius - distance) / mouse.radius;

            let targetSize = this.baseFontSize + (power * 6);
            this.fontSize += (targetSize - this.fontSize) * 0.2;

            let angle = Math.atan2(dy, dx);
            let pushForce = power * 2.2;
            let swirlForce = power * 1.2;

            this.vx -= Math.cos(angle) * pushForce - Math.sin(angle) * swirlForce;
            this.vy -= Math.sin(angle) * pushForce + Math.cos(angle) * swirlForce;
        } else {
            this.fontSize += (this.baseFontSize - this.fontSize) * 0.1;
        }

        let dx_home = this.baseX - this.x;
        let dy_home = this.baseY - this.y;

        this.vx += dx_home * 0.06;
        this.vy += dy_home * 0.06;

        this.vx *= 0.78;
        this.vy *= 0.78;

        this.x += this.vx;
        this.y += this.vy;
    }
}

let particlesArray = [];

imageElement.onload = function () {
    // Calculate the new scaled dimensions of your image
    const imgWidth = imageElement.width * imageScale;
    const imgHeight = imageElement.height * imageScale;

    // Set canvas dimensions incorporating padding + the scaled image size
    canvas.width = imgWidth + paddingLeft + paddingRight;
    canvas.height = imgHeight + paddingTop + paddingBottom;

    // Draw the image scaled and offset by padding
    ctx.drawImage(imageElement, paddingLeft, paddingTop, imgWidth, imgHeight);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particlesArray = [];
    let gridGap = 4;

    for (let y = 0; y < canvas.height; y += gridGap) {
        for (let x = 0; x < canvas.width; x += gridGap) {
            const index = (y * canvas.width + x) * 4;
            const red = pixels.data[index];
            const green = pixels.data[index + 1];
            const blue = pixels.data[index + 2];
            const alpha = pixels.data[index + 3];

            const brightness = (red + green + blue) / 3;

            if (alpha > 128 && brightness < 230) {
                particlesArray.push(new Particle(x, y, brightness));
            }
        }
    }
    animate();
};

function animate() {
    // paint the background color across the entire canvas each frame
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].draw();
        particlesArray[i].update();
    }
    requestAnimationFrame(animate);
}

// Toggle Side Menu Drawer
const menuBtn = document.getElementById('menu-btn');
const sideMenu = document.getElementById('side-menu');

menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('open');
    sideMenu.classList.toggle('open');
});

