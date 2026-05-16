document.addEventListener("DOMContentLoaded", function() {
    
    // ==========================================
    // 1. БУРГЕР-МЕНЮ И СЛАЙДЕР
    // ==========================================
    const burgerBtn = document.getElementById("burgerBtn");
    const headerMenu = document.getElementById("headerMenu");
    if (burgerBtn && headerMenu) {
        burgerBtn.addEventListener("click", () => {
            burgerBtn.classList.toggle("active");
            headerMenu.classList.toggle("active");
        });
    }

    const track = document.getElementById('workSlider');
    const btn = document.getElementById('nextWork');
    let isMoved = false;
    if (track && btn) {
        btn.addEventListener('click', () => {
            track.style.transform = !isMoved ? 'translateX(-78%)' : 'translateX(0)';
            btn.style.transform = !isMoved ? 'rotate(180deg)' : 'rotate(0deg)';
            isMoved = !isMoved;
        });
    }

    // ==========================================
    // 2. СТЕКЛЯННЫЙ ХАОС: КРАШ-ТЕСТ И ВЗРЫВЫ
    // ==========================================
    const chaosBtn = document.getElementById('chaosBtn');
    
    if (chaosBtn) {
        chaosBtn.addEventListener('click', function() {
            chaosBtn.style.display = 'none';
            if(document.querySelector('.promo-bar')) document.querySelector('.promo-bar').style.display = 'none';

            const { Engine, Runner, World, Bodies, Body, Vector, Composite, Events } = Matter;

            // Настройки движка для кучи осколков
            const engine = Engine.create({ positionIterations: 2, velocityIterations: 2 });
            const world = engine.world;
            engine.gravity.y = 1.5; // Мощная гравитация, чтобы осколки тяжело падали

            const runner = Runner.create();
            Runner.run(runner, engine);

            const scrollX = window.scrollX || window.pageXOffset;
            const scrollY = window.scrollY || window.pageYOffset;

            // Селекторы элементов сайта для падения
            const selectors = '.card, .step-card, .feature-card, .grid-item, .benefit-item, .testimonial-card, .hero-title, .section-title, .features-title, .main-text h2, .actions a, .actions button, .logo, .nav-links li';
            const elements = document.querySelectorAll(selectors);
            
            let physicsBodies = [];

            elements.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.width > 15 && rect.height > 15) {
                    const x = rect.left + scrollX + rect.width / 2;
                    const y = rect.top + scrollY + rect.height / 2;

                    // Стили перевода в абсолют для Matter.js
                    el.style.position = 'absolute';
                    el.style.left = (rect.left + scrollX) + 'px';
                    el.style.top = (rect.top + scrollY) + 'px';
                    el.style.width = rect.width + 'px';
                    el.style.height = rect.height + 'px';
                    el.style.margin = '0';
                    el.style.zIndex = '999';
                    el.style.transformOrigin = 'center center';
                    el.style.transition = 'none'; // Отключаем CSS плавность, чтобы не дергалось

                    const body = Bodies.rectangle(x, y, rect.width, rect.height, {
                        restitution: 0.1,
                        friction: 0.2,
                        density: 0.01,
                        label: 'whole-block'
                    });

                    body.domElement = el;
                    body.isBroken = false;
                    physicsBodies.push(body);
                }
            });

            // Размеры документа для постройки коробки мира
            const docWidth = Math.max(document.documentElement.scrollWidth, window.innerWidth);
            const docHeight = Math.max(document.documentElement.scrollHeight, window.innerHeight);

            // СОЗДАЕМ РЕАЛЬНЫЙ ВИДИМЫЙ ПОЛ СНИЗУ
            const floorEl = document.createElement('div');
            floorEl.style.position = 'absolute';
            floorEl.style.left = '0px';
            floorEl.style.top = (docHeight - 20) + 'px';
            floorEl.style.width = docWidth + 'px';
            floorEl.style.height = '20px';
            floorEl.style.background = 'linear-gradient(90deg, #ef4444, #3b82f6)'; // Яркая стеклянная линия перекрытия
            floorEl.style.boxShadow = '0 -4px 20px rgba(0,0,0,0.2)';
            floorEl.style.zIndex = '9999';
            document.body.appendChild(floorEl);

            const floor = Bodies.rectangle(docWidth / 2, docHeight - 10, docWidth * 2, 20, { isStatic: true, label: 'border' });
            const leftWall = Bodies.rectangle(-40, docHeight / 2, 80, docHeight * 2, { isStatic: true, label: 'border' });
            const rightWall = Bodies.rectangle(docWidth + 40, docHeight / 2, 80, docHeight * 2, { isStatic: true, label: 'border' });

            World.add(world, [...physicsBodies, floor, leftWall, rightWall]);

            // --- ДИНАМИЧЕСКИЙ КРАШ-ТЕСТ НА СЛУЧАЙНЫЕ ОСКОЛКИ ---
            function breakBody(body) {
                if (body.isBroken || body.label !== 'whole-block') return;
                body.isBroken = true;

                const el = body.domElement;
                const { x, y } = body.position;
                const w = parseFloat(el.style.width);
                const h = parseFloat(el.style.height);

                // Генерируем 8 случайных треугольных осколков разного размера через clip-path
                // Точки: центр слегка смещен (cx, cy) + случайные шаги к краям
                const cx = 40 + Math.random() * 20; // Смещение центра в %
                const cy = 40 + Math.random() * 20;

                const shardsData = [
                    { clip: `polygon(0% 0%, ${cx}% 0%, ${cx}% ${cy}%, 0% ${cy}%)`, dx: -w/4, dy: -h/4, size: (w*h)/4 },
                    { clip: `polygon(${cx}% 0%, 100% 0%, 100% ${cy}%, ${cx}% ${cy}%)`, dx: w/4, dy: -h/4, size: (w*h)/4 },
                    { clip: `polygon(0% ${cy}%, ${cx}% ${cy}%, ${cx}% 100%, 0% 100%)`, dx: -w/4, dy: h/4, size: (w*h)/4 },
                    { clip: `polygon(${cx}% ${cy}%, 100% ${cy}%, 100% 100%, ${cx}% 100%)`, dx: w/4, dy: h/4, size: (w*h)/4 },
                    // Дополнительные мелкие сколы по углам для хаотичности
                    { clip: `polygon(0% 0%, 30% 0%, 0% 40%)`, dx: -w/3, dy: -h/3, size: (w*h)/12, isSplinter: true },
                    { clip: `polygon(100% 0%, 70% 0%, 100% 40%)`, dx: w/3, dy: -h/3, size: (w*h)/12, isSplinter: true },
                    { clip: `polygon(0% 100%, 40% 100%, 0% 60%)`, dx: -w/3, dy: h/3, size: (w*h)/12, isSplinter: true },
                    { clip: `polygon(100% 100%, 60% 100%, 100% 60%)`, dx: w/3, dy: h/3, size: (w*h)/12, isSplinter: true }
                ];

                shardsData.forEach(data => {
                    // Если деталь слишком мелкая — она СРАЗУ исчезает (пропускаем создание физики)
                    if (data.size < 400 || (data.isSplinter && Math.random() > 0.5)) return;

                    const shardEl = el.cloneNode(true);
                    shardEl.style.clipPath = data.clip;
                    shardEl.style.webkitClipPath = data.clip;
                    shardEl.style.zIndex = '998';
                    
                    // Если это осколок-крошка, настраиваем плавное угасание через CSS анимацию
                    if (data.isSplinter || data.size < 1200) {
                        shardEl.style.transition = 'opacity 0.8s ease-out';
                        setTimeout(() => {
                            shardEl.style.opacity = '0';
                        }, 200 + Math.random() * 300);
                    }
                    
                    document.body.appendChild(shardEl);

                    // Размеры физической коробки под осколок
                    const sw = data.isSplinter ? w/4 : w/2;
                    const sh = data.isSplinter ? h/4 : h/2;

                    const shardBody = Bodies.rectangle(x + data.dx, y + data.dy, sw, sh, {
                        restitution: 0.3,
                        friction: 0.1,
                        density: 0.008,
                        label: data.isSplinter ? 'dust' : 'shard'
                    });

                    shardBody.domElement = shardEl;
                    
                    // Эффектный разлет кусков в разные стороны
                    Body.setVelocity(shardBody, {
                        x: body.velocity.x + (data.dx / w) * (6 + Math.random() * 4),
                        y: body.velocity.y + (data.dy / h) * (6 + Math.random() * 4)
                    });
                    // Закручиваем осколок
                    Body.setAngularVelocity(shardBody, (Math.random() - 0.5) * 0.2);

                    physicsBodies.push(shardBody);
                    World.add(world, shardBody);

                    // Полное удаление мелкой исчезнувшей крошки из памяти движка спустя секунду
                    if (data.isSplinter || data.size < 1200) {
                        setTimeout(() => {
                            Composite.remove(world, shardBody);
                            shardEl.remove();
                            physicsBodies = physicsBodies.filter(b => b !== shardBody);
                        }, 1000);
                    }
                });

                // Выпиливаем оригинальный целый элемент
                Composite.remove(world, body);
                el.remove();
                physicsBodies = physicsBodies.filter(b => b !== body);
            }

            // Отслеживание сильных столкновений
            Events.on(engine, 'collisionStart', function(event) {
                event.pairs.forEach(pair => {
                    const speedA = Vector.magnitude(pair.bodyA.velocity);
                    const speedB = Vector.magnitude(pair.bodyB.velocity);
                    const maxSpeed = Math.max(speedA, speedB);

                    // Порог скорости для разрушения
                    if (maxSpeed > 2.0) {
                        if (pair.bodyA.label === 'whole-block') breakBody(pair.bodyA);
                        if (pair.bodyB.label === 'whole-block') breakBody(pair.bodyB);
                    }
                });
            });

            // --- КЛИК МЫШКОЙ = КИНЕТИЧЕСКИЙ ВЗРЫВ ---
            window.addEventListener('mousedown', function(e) {
                if (e.target.id === 'chaosBtn') return;

                const mX = e.pageX;
                const mY = e.pageY;

                const explosionForce = 140; 
                const explosionRadius = 450; 

                physicsBodies.forEach(body => {
                    const bX = body.position.x;
                    const bY = body.position.y;
                    const distance = Math.hypot(bX - mX, bY - mY);

                    if (distance < explosionRadius && distance > 0) {
                        const forceDirection = { x: bX - mX, y: bY - mY };
                        const forceMagnitude = (1 - distance / explosionRadius) * explosionForce / body.mass;
                        
                        const force = {
                            x: (forceDirection.x / distance) * forceMagnitude,
                            y: (forceDirection.y / distance) * forceMagnitude
                        };

                        Body.applyForce(body, body.position, force);

                        // От взрыва блоки ломаются прямо в воздухе
                        if (body.label === 'whole-block' && forceMagnitude > 1.2) {
                            setTimeout(() => breakBody(body), 10);
                        }
                    }
                });
            });

            // Рендеринг позиций (Синхронизация Matter.js с CSS)
            Events.on(engine, 'afterUpdate', function() {
                physicsBodies.forEach((body) => {
                    if (!body.domElement) return;
                    const { x, y } = body.position;
                    const width = parseFloat(body.domElement.style.width);
                    const height = parseFloat(body.domElement.style.height);
                    
                    body.domElement.style.left = '0px';
                    body.domElement.style.top = '0px';
                    body.domElement.style.transform = `translate3d(${x - width / 2}px, ${y - height / 2}px, 0) rotate(${body.angle}rad)`;
                });
            });
        });
    }
});