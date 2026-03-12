/**
 * Interactive Galactic Network Background
 * A visually stunning, premium fluid constellation effect
 */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

// Premium theme colors (matching CSS: Blue, Violet, Cyan)
const colors = ['#3b82f6', '#8b5cf6', '#0ea5e9', '#6366f1'];

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

// Remove mouse force when leaving window
window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.baseX = this.x;
        this.baseY = this.y;
        this.size = Math.random() * 2 + 0.5;
        this.density = (Math.random() * 30) + 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.angle = Math.random() * 360;
        this.speed = Math.random() * 0.5 + 0.1;
    }

    update() {
        // Subtle floating movement
        this.angle += this.speed * 0.02;
        this.baseX += Math.cos(this.angle) * 0.5;
        this.baseY += Math.sin(this.angle) * 0.5;

        // Wrap around boundaries
        if (this.baseX < 0 || this.baseX > canvas.width) this.baseX = Math.random() * canvas.width;
        if (this.baseY < 0 || this.baseY > canvas.height) this.baseY = Math.random() * canvas.height;

        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        
        // Interaction radius
        let maxDistance = 150;
        let force = (maxDistance - distance) / maxDistance;
        let directionX = (forceDirectionX * force * this.density);
        let directionY = (forceDirectionY * force * this.density);

        if (mouse.x !== undefined && distance < maxDistance) {
            // Push away from mouse
            this.x -= directionX;
            this.y -= directionY;
        } else {
            // Smoothly return to base position
            if (this.x !== this.baseX) {
                let dxBase = this.x - this.baseX;
                this.x -= dxBase / 20;
            }
            if (this.y !== this.baseY) {
                let dyBase = this.y - this.baseY;
                this.y -= dyBase / 20;
            }
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        
        // Elegant glow effect
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;
        
        ctx.fill();
        ctx.closePath();
    }
}

function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = [];
    
    // Adjust particle count based on screen size for performance
    const numberOfParticles = (canvas.width * canvas.height) / 4500;
    for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    // Clear with opacity for slight trail effect
    // Read theme mode to adjust trail color
    const isLightMode = document.body.classList.contains('light-theme');
    ctx.fillStyle = isLightMode ? 'rgba(248, 250, 252, 0.3)' : 'rgba(15, 23, 42, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Disable shadow for connections to improve performance
    ctx.shadowBlur = 0;
    
    // Draw constellations (connections)
    for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 80) {
                ctx.beginPath();
                // Alpha fades out as distance increases
                const alpha = 0.2 - (distance / 400);
                
                // Use gradient for lines based on connecting particles
                let gradient = ctx.createLinearGradient(particles[a].x, particles[a].y, particles[b].x, particles[b].y);
                gradient.addColorStop(0, particles[a].color.replace(')', `, ${alpha})`).replace('rgb', 'rgba'));
                gradient.addColorStop(1, particles[b].color.replace(')', `, ${alpha})`).replace('rgb', 'rgba'));
                
                // Fallback to simple color if hex is used (which it is)
                // Just use a primary blue with varying alpha for the net
                ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
                
                ctx.lineWidth = 1;
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
                ctx.closePath();
            }
        }
    }
    
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    init();
});

init();
animate();
