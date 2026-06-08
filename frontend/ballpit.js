/**
 * @file ballpit.js
 * @description Engine 2D para simulação de partículas.
 * Otimizado para execução em 60+ FPS via requestAnimationFrame.
 * Complexidade algorítmica de colisão espacial: O(N^2). Tolerável para N <= 300.
 */

class Particle {
    constructor(canvasWidth, canvasHeight) {
        this.radius = Math.random() * 15 + 8; // Variância de massa espacial
        this.x = Math.random() * (canvasWidth - this.radius * 2) + this.radius;
        this.y = Math.random() * (canvasHeight - this.radius * 2) + this.radius;
        
        // Vetores de velocidade inicializados com energia cinética latente
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        
        // Massa diretamente proporcional à área (πr²) para inércia realista
        this.mass = this.radius * this.radius;
    }

    /**
     * Aplica forças físicas (Gravidade e Atrito) aos tensores de velocidade.
     * @param {number} gravity - Aceleração escalar no eixo Y.
     * @param {number} friction - Coeficiente de dissipação de energia (0.0 a 1.0).
     */
    applyForces(gravity, friction) {
        this.vy += gravity;
        this.vx *= friction;
        this.vy *= friction;
        
        this.x += this.vx;
        this.y += this.vy;
    }

    /**
     * Resolução de restrições de contorno (Bounding Box).
     * @param {number} width - Limite horizontal X.
     * @param {number} height - Limite vertical Y.
     * @param {number} wallBounce - Coeficiente de restituição térmica (elasticidade).
     */
    resolveBoundaries(width, height, wallBounce) {
        if (this.x + this.radius > width) {
            this.x = width - this.radius;
            this.vx *= -wallBounce;
        } else if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx *= -wallBounce;
        }

        if (this.y + this.radius > height) {
            this.y = height - this.radius;
            this.vy *= -wallBounce;
        } else if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.vy *= -wallBounce;
        }
    }

    /**
     * Pipeline de renderização. Emula refração de luz em polímeros estirenos.
     * @param {CanvasRenderingContext2D} ctx - Contexto estrito de desenho 2D.
     */
    render(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

        // Sombreamento PBR iterativo (Phong Specular aproximado)
        const gradient = ctx.createRadialGradient(
            this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.1,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.01)');

        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
}

class BallpitSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        // alpha: true garante a visualização do background CSS sob o canvas
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        
        this.particles = [];
        this.config = {
            count: 100,
            gravity: 0.03, // Micro-gravidade ajustada para fluidez visual
            friction: 0.998,
            wallBounce: 0.95
        };

        this.initViewport();
        this.populateState();
        
        window.addEventListener('resize', () => this.initViewport());
        
        // Inicia o ciclo de vida do motor
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    initViewport() {
        // Obtenção da densidade de pixels (DPR) para mitigar serrilhamento em displays Retina/4K
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.ctx.scale(dpr, dpr);
    }

    populateState() {
        for (let i = 0; i < this.config.count; i++) {
            this.particles.push(new Particle(window.innerWidth, window.innerHeight));
        }
    }

    /**
     * Resolução de colisão elástica AABB/Radial combinada.
     * Implementa conservação de Momento (p = m*v) no eixo de impacto.
     */
    solveCollisions() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const p1 = this.particles[i];
                const p2 = this.particles[j];

                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.hypot(dx, dy);
                const minDistance = p1.radius + p2.radius;

                // Restrição de penetração
                if (distance < minDistance) {
                    const nx = dx / distance;
                    const ny = dy / distance;

                    // Correção posicional (Mitigação de 'sinking' por delta T inconsistente)
                    const overlap = minDistance - distance;
                    const correction = overlap / 2;
                    
                    p1.x += nx * correction;
                    p1.y += ny * correction;
                    p2.x -= nx * correction;
                    p2.y -= ny * correction;

                    // Dinâmica de impacto 1D baseada em massas
                    const kx = (p1.vx - p2.vx);
                    const ky = (p1.vy - p2.vy);
                    
                    const p = 2.0 * (nx * kx + ny * ky) / (p1.mass + p2.mass);

                    p1.vx -= p * p2.mass * nx;
                    p1.vy -= p * p2.mass * ny;
                    p2.vx += p * p1.mass * nx;
                    p2.vy += p * p1.mass * ny;
                }
            }
        }
    }

    /**
     * Tick Rate Master. Sincronizado ao refresh rate nativo do monitor via VSync.
     */
    loop() {
        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        this.solveCollisions();

        for (const particle of this.particles) {
            particle.applyForces(this.config.gravity, this.config.friction);
            particle.resolveBoundaries(window.innerWidth, window.innerHeight, this.config.wallBounce);
            particle.render(this.ctx);
        }

        requestAnimationFrame(this.loop);
    }
}

// Inicialização autônoma ao concluir a montagem da árvore DOM
document.addEventListener('DOMContentLoaded', () => {
    new BallpitSimulation('lux-ballpit');
});