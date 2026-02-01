document.addEventListener('DOMContentLoaded', () => {

    // --- Custom Cursor ---
    const cursor = document.getElementById('cursor');
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    document.addEventListener('mousedown', () => cursor.style.transform = 'scale(0.8)');
    document.addEventListener('mouseup', () => cursor.style.transform = 'scale(1)');

    // --- Background Canvas (Particles/Stardust) ---
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5;
            this.speedX = (Math.random() - 0.5) * 0.2;
            this.speedY = (Math.random() - 0.5) * 0.2;
            this.opacity = Math.random() * 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.fillStyle = `rgba(245, 245, 247, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < 150; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();

    // --- Scroll Transitions & Progress ---
    const progressBar = document.querySelector('.progress-bar');
    window.addEventListener('scroll', () => {
        const h = document.documentElement,
            b = document.body,
            st = 'scrollTop',
            sh = 'scrollHeight';
        const percent = (h[st] || b[st]) / ((h[sh] || b[sh]) - h.clientHeight) * 100;
        if (progressBar) progressBar.style.height = percent + '%';

        // Parallax Effects
        const scrolled = window.scrollY;

        // Items with data-parallax
        document.querySelectorAll('[data-parallax]').forEach(el => {
            const speed = parseFloat(el.getAttribute('data-parallax'));
            el.style.transform = `translateY(${scrolled * speed}px)`;
        });

        // Backgrounds with data-speed
        document.querySelectorAll('.parallax-bg').forEach(bg => {
            const speed = parseFloat(bg.getAttribute('data-speed'));
            bg.style.transform = `translateY(${scrolled * speed}px) scale(1.1)`;
        });
    });

    // --- Persistence & SPA Navigation ---
    const handleNavigation = async (url) => {
        const bgMusic = document.getElementById('bg-music');
        const storyContainer = document.getElementById('story-container');

        // Safety check for anchor navigation on same page
        const targetUrl = new URL(url, window.location.origin);
        const normalizePath = (p) => p.replace(/\/index\.html$/, '/').replace(/\/$/, '/index.html');
        const currentPath = normalizePath(window.location.pathname);
        const targetPath = normalizePath(targetUrl.pathname);

        if (targetPath === currentPath && targetUrl.hash) {
            const anchorId = targetUrl.hash.slice(1);
            const target = document.getElementById(anchorId);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                window.history.pushState({ path: url }, '', url);
                return;
            }
        }

        const isAnchor = url.includes('#');
        const baseUrl = isAnchor ? url.split('#')[0] : url;
        const anchorId = isAnchor ? url.split('#')[1] : null;

        // Transition Out
        storyContainer.style.transition = 'opacity 0.6s ease, filter 0.6s ease';
        storyContainer.style.opacity = '0';
        storyContainer.style.filter = 'blur(10px)';

        try {
            const response = await fetch(baseUrl);
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const mainNode = doc.querySelector('main');

            if (!mainNode) throw new Error('No main element found');

            const newContent = mainNode.innerHTML;
            const newTitle = doc.querySelector('title').innerText;

            setTimeout(() => {
                // Update Content
                storyContainer.innerHTML = newContent;
                document.title = newTitle;

                // CRITICAL: Prevent music interruption
                if (bgMusic && bgMusic.paused && bgMusic.currentTime > 0) {
                    bgMusic.play().catch(() => { });
                }

                window.history.pushState({ path: url }, '', url);

                // Re-initialize logic
                reinitPageLogic();

                // Transition In
                storyContainer.style.opacity = '1';
                storyContainer.style.filter = 'blur(0px)';

                // Handle Scroll with delay to ensure layout is ready
                setTimeout(() => {
                    if (anchorId) {
                        const target = document.getElementById(anchorId);
                        if (target) {
                            target.scrollIntoView({ behavior: 'smooth' });
                        }
                    } else {
                        window.scrollTo(0, 0);
                    }
                }, 100);

                document.body.style.overflow = 'auto';
                document.body.style.overflowX = 'hidden';
            }, 600);
        } catch (err) {
            console.error('Navigation failed:', err);
            // In case of failure, we avoid a full reload to protect the audio
        }
    };

    const startPencilSketch = (container) => {
        const canvas = document.getElementById('drawing-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const img = document.getElementById('sketch-img');
        const pencilTip = document.getElementById('pencil-tip');

        const initSketch = () => {
            canvas.width = container.offsetWidth;
            canvas.height = container.offsetHeight;

            // Trigger the CSS transitions for mask and sketch layer
            setTimeout(() => container.classList.add('revealed'), 1500);

            let frame = 0;
            const drawStroke = () => {
                if (frame > 600) return; // Duration of pencil strokes

                for (let i = 0; i < 15; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;

                    // Simulate pencil strokes
                    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30);
                    ctx.stroke();

                    // Move pencil tip
                    if (pencilTip && i === 0) {
                        pencilTip.style.left = x + 'px';
                        pencilTip.style.top = y + 'px';
                    }
                }

                frame++;
                requestAnimationFrame(drawStroke);
            };

            container.classList.add('drawing');
            drawStroke();
        };

        if (img.complete) initSketch();
        else img.onload = initSketch;
    };

    const reinitPageLogic = () => {
        // Re-observe elements
        document.querySelectorAll('.scroll-reveal, .word-reveal, .glitch').forEach(el => revealObserver.observe(el));

        // Advanced Pencil Sketch Trigger
        const mcContainer = document.getElementById('mc-photo-container');
        if (mcContainer) {
            startPencilSketch(mcContainer);
        }

        // Re-init text reveals
        initTextReveals();

        // Re-init specific buttons
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                if (bgMusic && bgMusic.paused) bgMusic.play();
                document.body.style.overflow = 'auto';
                document.body.style.overflowX = 'hidden';
                document.getElementById('scene-2').scrollIntoView({ behavior: 'smooth' });
            });
        }

        // Re-init internal links
        document.querySelectorAll('a').forEach(link => {
            const href = link.getAttribute('href');
            if (href) {
                // Handle internal links, anchors, and SPA navigation
                const isInternal = href.includes('.html') || href.startsWith('#') || href === 'index.html' || href === './';

                if (isInternal) {
                    link.addEventListener('click', (e) => {
                        const target = link.getAttribute('href');
                        e.preventDefault();
                        handleNavigation(target);
                    });
                }
            }
        });
    };

    window.addEventListener('popstate', () => {
        handleNavigation(window.location.href);
    });

    // --- Scene Logic (Initial) ---
    const bgMusic = document.getElementById('bg-music');

    // Direct initialization of start button at page load
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (bgMusic && bgMusic.paused) {
                bgMusic.play().catch(error => console.log("Audio play failed:", error));
            }
            document.body.style.overflow = 'auto';
            document.body.style.overflowX = 'hidden';

            const scene2 = document.getElementById('scene-2');
            if (scene2) {
                scene2.scrollIntoView({ behavior: 'smooth' });
            }

            // Hero image transition
            const heroImg = document.getElementById('hero-img');
            if (heroImg) {
                heroImg.style.opacity = '0.5';
                heroImg.style.filter = 'blur(0px)';
            }
        });
    }

    // Intersection Observer for reveals
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // Specific: Glitch Scene 4
                if (entry.target.classList.contains('glitch')) {
                    setTimeout(() => entry.target.classList.add('glitch-active'), 500);
                }

                // Specific: Final Scene 7
                if (entry.target.closest('#scene-7')) {
                    document.querySelector('.final-reveal').style.opacity = '1';
                }
            }
        });
    }, { threshold: 0.1 });

    const initTextReveals = () => {
        const textReveals = document.querySelectorAll('.text-reveal');
        textReveals.forEach(el => {
            if (el.children.length > 0) return; // Prevent double reveal
            const text = el.textContent;
            el.textContent = '';
            const delay = parseInt(el.getAttribute('data-delay') || 0);
            setTimeout(() => {
                text.split('').forEach((char, i) => {
                    const span = document.createElement('span');
                    span.textContent = char === ' ' ? '\u00A0' : char;
                    span.style.animation = `letterFade 1s forwards ${i * 40}ms`;
                    el.appendChild(span);
                });
            }, delay);
        });
    };

    // --- Start ---
    reinitPageLogic();
});
