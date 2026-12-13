/* ==========================================================================
   SPARK R&D LABS — INTERACTIVE UI CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==========================================
       0. SECURITY HELPERS, TOAST & MODAL
       ========================================== */
    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeUrl(url) {
        const trimmed = String(url || '').trim();
        if (trimmed.startsWith('/')) return trimmed;
        try {
            const parsed = new URL(trimmed, window.location.origin);
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
                return parsed.href;
            }
        } catch (_) { /* invalid URL */ }
        return '#';
    }

    const toastEl = document.getElementById('sparkToast');
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2800);
    }

    const modalBackdrop = document.getElementById('sparkModalBackdrop');
    const modalBody = document.getElementById('sparkModalBody');
    const modalClose = document.getElementById('sparkModalClose');
    let lastFocusedElement = null;

    function openModal(htmlContent) {
        if (!modalBackdrop || !modalBody) return;
        lastFocusedElement = document.activeElement;
        modalBody.innerHTML = htmlContent;
        modalBody.querySelectorAll('[data-close-modal]').forEach((el) => {
            el.addEventListener('click', closeModal);
        });
        modalBackdrop.classList.add('open');
        modalBackdrop.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus({ preventScroll: true });
    }

    function closeModal() {
        if (!modalBackdrop) return;
        if (document.activeElement && modalBackdrop.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        modalBackdrop.classList.remove('open');
        modalBackdrop.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus({ preventScroll: true });
        }
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (e) => {
            if (e.target === modalBackdrop) closeModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('open')) {
            closeModal();
        }
    });

    /* ==========================================
       1. AMBIENT GLOW, HEADER & SCROLL SPY
       ========================================== */
    const mouseGlow = document.getElementById('mouseGlow');
    const mainHeader = document.getElementById('mainHeader');
    const scrollProgress = document.getElementById('scrollProgress');
    const navToggle = document.getElementById('navToggle');
    const mainNav = document.getElementById('mainNav');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    if (!prefersReducedMotion) {
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (mouseGlow) {
                mouseGlow.style.left = `${mouseX}px`;
                mouseGlow.style.top = `${mouseY}px`;
            }
        });
    } else if (mouseGlow) {
        mouseGlow.style.display = 'none';
    }

    if (navToggle && mainNav) {
        const setNavOpen = (open) => {
            mainNav.classList.toggle('active', open);
            navToggle.classList.toggle('active', open);
            navToggle.setAttribute('aria-expanded', String(open));
            const bars = navToggle.querySelectorAll('.bar');
            if (bars.length === 3) {
                bars[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : 'none';
                bars[1].style.opacity = open ? '0' : '1';
                bars[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : 'none';
            }
        };

        navToggle.addEventListener('click', () => {
            setNavOpen(!mainNav.classList.contains('active'));
        });

        mainNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setNavOpen(false));
        });
    }

    const trackedSections = Array.from(document.querySelectorAll('main section[id]'));
    const navSectionLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));

    function handleScroll() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

        if (scrollProgress) scrollProgress.style.width = `${pct}%`;
        if (mainHeader) mainHeader.classList.toggle('scrolled', scrollTop > 24);

        if (trackedSections.length && navSectionLinks.length) {
            let currentId = '';
            const offset = scrollTop + 160;
            trackedSections.forEach((sec) => {
                if (offset >= sec.offsetTop) currentId = sec.id;
            });
            navSectionLinks.forEach((link) => {
                const targetId = link.getAttribute('href').slice(1);
                link.classList.toggle('active', targetId === currentId);
            });
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* ==========================================
       2. RESTRAINED AMBIENT CONSTELLATION CANVAS
       ========================================== */
    const neuralCanvas = document.getElementById('neuralCanvas');
    if (neuralCanvas && !prefersReducedMotion) {
        const ctx = neuralCanvas.getContext('2d');
        let particles = [];
        let vw = window.innerWidth;
        let vh = window.innerHeight;
        let connectionDist = 110;

        const createParticles = () => {
            const count = vw < 768 ? 20 : 48;
            connectionDist = vw < 768 ? 80 : 115;
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * vw,
                y: Math.random() * vh,
                vx: (Math.random() - 0.5) * 0.28,
                vy: (Math.random() - 0.5) * 0.28,
                r: Math.random() * 1.2 + 0.5
            }));
        };

        const resizeNeural = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            vw = window.innerWidth;
            vh = window.innerHeight;
            neuralCanvas.width = vw * dpr;
            neuralCanvas.height = vh * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            createParticles();
        };

        const animateNeural = () => {
            ctx.clearRect(0, 0, vw, vh);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > vw) p.vx *= -1;
                if (p.y < 0 || p.y > vh) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = i % 3 === 0 ? 'rgba(224, 90, 18, 0.28)' : 'rgba(11, 99, 206, 0.28)';
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dist = Math.hypot(p.x - q.x, p.y - q.y);
                    if (dist < connectionDist) {
                        const alpha = ((1 - dist / connectionDist) * 0.14).toFixed(3);
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = `rgba(10, 46, 92, ${alpha})`;
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateNeural);
        };

        window.addEventListener('resize', resizeNeural);
        resizeNeural();
        animateNeural();
    }

    /* ==========================================
       3. TEAM FILTERING, SEARCH & PROFILE MODAL
       ========================================== */
    const filterButtons = document.querySelectorAll('.filter-controls .filter-btn');
    const teamCards = Array.from(document.querySelectorAll('#teamGrid .member-card'));
    const teamSearchInput = document.getElementById('teamSearchInput');
    const teamCountDisplay = document.getElementById('teamCountDisplay');
    const orgColumns = document.querySelectorAll('.org-division-column');
    const activeArchLabel = document.getElementById('activeArchLabel');
    const resetArchBtn = document.getElementById('resetArchBtn');

    let activeDivision = 'all';
    let searchQuery = '';

    const engineerProfiles = {};
    teamCards.forEach((card) => {
        const id = card.getAttribute('data-member-id');
        if (!id) return;
        const name = card.querySelector('.member-name')?.textContent.trim() || '';
        const role = card.querySelector('.member-role')?.textContent.trim() || '';
        const tag = card.querySelector('.member-tag')?.textContent.trim() || '';
        const img = card.querySelector('.member-photo')?.getAttribute('src') || '';
        const skills = Array.from(card.querySelectorAll('.member-skills span')).map((s) => s.textContent.trim());
        const linkedin = card.querySelector('.member-socials a')?.getAttribute('href') || '';
        const divisions = (card.getAttribute('data-division') || '').split(' ');
        engineerProfiles[id] = { id, name, role, tag, img, skills, linkedin, divisions };
    });

    function openEngineerProfile(memberId) {
        const m = engineerProfiles[memberId];
        if (!m) return;
        const skillsHtml = m.skills.map((s) => `<span>${escapeHTML(s)}</span>`).join('');
        const divisionSummary = m.divisions.includes('marketing')
            ? `${m.tag} • Growth & Outreach`
            : m.tag;

        openModal(`
            <div class="modal-stack">
                <div class="modal-profile-header">
                    <img src="${escapeHTML(m.img)}" alt="${escapeHTML(m.name)}" class="modal-profile-avatar">
                    <div>
                        <span class="member-tag tag-blue">${escapeHTML(divisionSummary)}</span>
                        <h3 class="modal-title-lg">${escapeHTML(m.name)}</h3>
                        <p class="modal-subtitle-muted">${escapeHTML(m.role)}</p>
                    </div>
                </div>
                <div class="modal-panel-box">
                    <div class="modal-panel-heading">CORE COMPETENCIES</div>
                    <div class="member-skills">${skillsHtml}</div>
                </div>
                <div class="modal-actions-row">
                    <a href="${escapeHTML(safeUrl(m.linkedin))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">LinkedIn Profile &rarr;</a>
                    <a href="#contact" class="btn btn-secondary" data-close-modal>Start a Conversation</a>
                </div>
            </div>
        `);
    }

    function applyTeamFilters() {
        let visibleCount = 0;
        const q = searchQuery.toLowerCase();

        teamCards.forEach((card) => {
            const divs = (card.getAttribute('data-division') || '').split(' ');
            const textBlob = card.textContent.toLowerCase();
            const matchesDiv = activeDivision === 'all' || divs.includes(activeDivision);
            const matchesQuery = !q || textBlob.includes(q);
            const show = matchesDiv && matchesQuery;

            card.classList.toggle('hide', !show);
            if (show) visibleCount++;
        });

        if (teamCountDisplay) {
            teamCountDisplay.textContent = `${visibleCount} / ${teamCards.length} Engineers`;
        }

        filterButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-filter') === activeDivision);
        });

        orgColumns.forEach((col) => {
            col.classList.toggle('active', col.getAttribute('data-division') === activeDivision);
        });

        if (activeArchLabel) {
            const labels = {
                all: 'All 4 Engineering Divisions (12 Engineers)',
                ai: 'AI & Systems Division (2 Engineers)',
                software: 'Software & Cloud Division (3 Engineers)',
                hardware: 'Hardware & 3D Division (4 Engineers)',
                eee: 'EEE & Power Division (3 Engineers)',
                marketing: 'Outreach & Growth Leads (3 Engineers)'
            };
            activeArchLabel.textContent = labels[activeDivision] || labels.all;
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeDivision = btn.getAttribute('data-filter') || 'all';
            applyTeamFilters();
        });
    });

    if (teamSearchInput) {
        teamSearchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            applyTeamFilters();
        });
    }

    document.querySelectorAll('[data-dossier]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openEngineerProfile(btn.getAttribute('data-dossier'));
        });
    });

    document.querySelectorAll('.org-member-chip').forEach((chip) => {
        chip.addEventListener('click', (e) => {
            e.stopPropagation();
            openEngineerProfile(chip.getAttribute('data-member-id'));
        });
    });

    orgColumns.forEach((col) => {
        col.addEventListener('click', () => {
            const div = col.getAttribute('data-division');
            activeDivision = activeDivision === div ? 'all' : div;
            applyTeamFilters();
            const teamSec = document.getElementById('team');
            if (teamSec && activeDivision !== 'all') {
                teamSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    if (resetArchBtn) {
        resetArchBtn.addEventListener('click', () => {
            activeDivision = 'all';
            searchQuery = '';
            if (teamSearchInput) teamSearchInput.value = '';
            applyTeamFilters();
        });
    }

    /* ==========================================
       4. 3D INTERACTIVE TECHNOLOGY SPHERE
       ========================================== */
    const tagCanvas = document.getElementById('tagSphereCanvas');
    const activeCategoryLabel = document.getElementById('activeCategoryName');
    const categoryCards = document.querySelectorAll('.tech-category-card');
    const techFocusName = document.getElementById('techFocusName');
    const techFocusDesc = document.getElementById('techFocusDesc');
    const techDivisionTag = document.getElementById('techDivisionTag');

    if (tagCanvas) {
        const ctx = tagCanvas.getContext('2d');
        const technologySets = [
            ['Python', 'TensorFlow', 'PyTorch', 'OpenCV', 'Scikit', 'Numpy', 'Keras', 'Edge AI', 'CUDA'],
            ['React', 'Node.js', 'Express', 'MongoDB', 'AWS', 'Firebase', 'REST APIs', 'WebSockets', 'Docker'],
            ['ESP32', 'STM32', 'Arduino', 'FreeRTOS', 'UART', 'I2C/SPI', 'BLE Core', 'MQTT', 'Firmware'],
            ['Altium Designer', 'KiCad', 'Eagle PCB', 'SMPS', 'LDOs', 'EMI Shield', 'Oscilloscope', 'Multi-Layer'],
            ['Fusion 360', 'SolidWorks', 'Blender', '3D Printing', 'Rapid Prototypes', 'Enclosures', 'Thermal Venting']
        ];

        const domainDetails = [
            {
                color: '#0a2e5c',
                focus: 'Edge Vision & Neural Classifiers',
                desc: 'Real-time inference pipelines optimized for edge devices and cloud orchestration.',
                division: 'AI & Systems'
            },
            {
                color: '#0284c7',
                focus: 'Full-Stack Cloud & Telemetry APIs',
                desc: 'Low-latency React interfaces, MQTT messaging, WebSockets, and scalable cloud infrastructure.',
                division: 'Software & Cloud'
            },
            {
                color: '#e05a12',
                focus: 'Bare-Metal & RTOS Firmware',
                desc: 'Deterministic STM32 and ESP32 drivers, sensor fusion loops, and OTA telemetry bridges.',
                division: 'Hardware & 3D'
            },
            {
                color: '#b45309',
                focus: 'High-Speed Mixed-Signal PCBs',
                desc: 'Multi-layer Altium and KiCad layouts, SMPS regulation, EMI mitigation, and bench validation.',
                division: 'EEE & Power'
            },
            {
                color: '#b91c1c',
                focus: 'Industrial Enclosures & Thermal CAD',
                desc: 'Production-ready Fusion 360 and SolidWorks housings engineered for airflow and rapid tooling.',
                division: 'Hardware & 3D'
            }
        ];

        let width = 460;
        let height = 360;
        let tags = [];
        let currentSetIndex = 0;
        let rotX = 0.22;
        let rotY = -0.32;
        let isDragging = false;
        let lastDragX = 0;
        let lastDragY = 0;

        const resizeSphere = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = tagCanvas.parentElement ? tagCanvas.parentElement.clientWidth : 460;
            height = 360;
            tagCanvas.width = width * dpr;
            tagCanvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const buildSphere = (idx) => {
            const set = technologySets[idx] || technologySets[0];
            const radius = Math.min(width, height) * 0.34;
            tags = set.map((text, i) => {
                const phi = Math.acos(-1 + (2 * i) / set.length);
                const theta = Math.sqrt(set.length * Math.PI) * phi;
                return {
                    text,
                    x: radius * Math.sin(phi) * Math.cos(theta),
                    y: radius * Math.sin(phi) * Math.sin(theta),
                    z: radius * Math.cos(phi)
                };
            });
        };

        const drawSphere = () => {
            ctx.clearRect(0, 0, width, height);
            if (!isDragging) {
                rotX *= 0.965;
                rotY *= 0.965;
                if (Math.abs(rotY) < 0.14) rotY = 0.14;
                if (Math.abs(rotX) < 0.05) rotX = 0.05;
            }

            const dtr = Math.PI / 180;
            const sa = Math.sin(rotX * dtr);
            const ca = Math.cos(rotX * dtr);
            const sb = Math.sin(rotY * dtr);
            const cb = Math.cos(rotY * dtr);
            const depth = 340;
            const accent = domainDetails[currentSetIndex].color;

            const projected = tags.map((tag) => {
                const ry1 = tag.y * ca - tag.z * sa;
                const rz1 = tag.y * sa + tag.z * ca;
                const rx2 = tag.x * cb + rz1 * sb;
                const rz2 = -tag.x * sb + rz1 * cb;
                tag.x = rx2;
                tag.y = ry1;
                tag.z = rz2;

                const scale = depth / (depth + rz2);
                return {
                    text: tag.text,
                    cx: rx2 * scale + width / 2,
                    cy: ry1 * scale + height / 2,
                    scale,
                    z: rz2
                };
            });

            projected.sort((a, b) => b.z - a.z);

            projected.forEach((p) => {
                ctx.save();
                ctx.translate(p.cx, p.cy);
                const fontSize = Math.max(11, Math.round(14 * p.scale));
                ctx.font = `600 ${fontSize}px "Space Grotesk", sans-serif`;
                ctx.fillStyle = accent;
                ctx.globalAlpha = Math.max(0.24, Math.min(1, (p.scale - 0.55) * 1.45));
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(p.text, 0, 0);
                ctx.restore();
            });
        };

        tagCanvas.addEventListener('pointerdown', (e) => {
            isDragging = true;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
        });
        window.addEventListener('pointerup', () => { isDragging = false; });
        tagCanvas.addEventListener('pointermove', (e) => {
            if (isDragging) {
                rotY = (e.clientX - lastDragX) * 0.25;
                rotX = -(e.clientY - lastDragY) * 0.25;
                lastDragX = e.clientX;
                lastDragY = e.clientY;
            } else {
                const rect = tagCanvas.getBoundingClientRect();
                const x = e.clientX - rect.left - width / 2;
                const y = e.clientY - rect.top - height / 2;
                rotX = -y * 0.007;
                rotY = x * 0.007;
            }
        });

        categoryCards.forEach((card, idx) => {
            card.addEventListener('click', () => {
                categoryCards.forEach((c) => c.classList.remove('active'));
                card.classList.add('active');
                currentSetIndex = idx;
                const info = domainDetails[idx];

                if (activeCategoryLabel) {
                    activeCategoryLabel.textContent = card.querySelector('h4').textContent;
                }
                if (techFocusName) techFocusName.textContent = info.focus;
                if (techFocusDesc) techFocusDesc.textContent = info.desc;
                if (techDivisionTag) techDivisionTag.textContent = info.division;

                buildSphere(idx);
            });
        });

        resizeSphere();
        buildSphere(0);
        window.addEventListener('resize', () => {
            resizeSphere();
            buildSphere(currentSetIndex);
        });

        if (!prefersReducedMotion) {
            const loopSphere = () => {
                drawSphere();
                requestAnimationFrame(loopSphere);
            };
            loopSphere();
        } else {
            drawSphere();
        }
    }

    /* ==========================================
       5. INTERACTIVE 7-PHASE ROADMAP
       ========================================== */
    const timelineSteps = Array.from(document.querySelectorAll('#timelineFlow .timeline-step'));
    const phaseGateBadge = document.getElementById('phaseGateBadge');
    const phaseInspectorTitle = document.getElementById('phaseInspectorTitle');
    const phaseInspectorDetail = document.getElementById('phaseInspectorDetail');
    const prevPhaseBtn = document.getElementById('prevPhaseBtn');
    const nextPhaseBtn = document.getElementById('nextPhaseBtn');

    const phaseDetails = [
        {
            badge: 'Phase 01 — Feasibility & Scoping',
            title: 'Idea Formulation — Deliverable Lock',
            detail: 'Cross-division alignment across AI, Software, Hardware, and EEE leads to lock physical constraints, BOM targets, and deployment milestones.'
        },
        {
            badge: 'Phase 02 — Architecture & Modeling',
            title: 'Deep Research — Simulation & Topology',
            detail: 'Component derating analysis, neural network topology benchmarks, RF/power budget verification, and CAD structural envelopes.'
        },
        {
            badge: 'Phase 03 — Bench Prototyping',
            title: 'Rapid Prototyping — Functional Proof',
            detail: 'STM32/ESP32 firmware bring-up, breadboard signal routing, rapid 3D-printed housings, and initial API integration.'
        },
        {
            badge: 'Phase 04 — Stress & Signal Sign-off',
            title: 'Validation & Testing — Field Calibration',
            detail: 'Oscilloscope bus verification, thermal soak testing, sensor calibration curves, and edge AI accuracy validation against field data.'
        },
        {
            badge: 'Phase 05 — Production Hardware',
            title: 'Industrial Design — Altium & Chassis Freeze',
            detail: 'Multi-layer Altium PCB routing, 0603/0402 SMD optimization, EMI shielding, and precision DFM mechanical CAD assemblies.'
        },
        {
            badge: 'Phase 06 — Cloud & OTA Rollout',
            title: 'Deployment — Field Systems Online',
            detail: 'Production cloud pipelines, secure MQTT/TLS brokers, OTA firmware channels, and live client operator dashboards.'
        },
        {
            badge: 'Phase 07 — Scale & Compliance',
            title: 'Commercialization — Manufacturing Ready',
            detail: 'CE/FCC pre-compliance readiness, supplier BOM handoff, SaaS API packaging, and ongoing engineering support.'
        }
    ];

    if (timelineSteps.length) {
        let currentPhase = 0;

        const setPhase = (idx) => {
            currentPhase = (idx + timelineSteps.length) % timelineSteps.length;
            timelineSteps.forEach((step, i) => step.classList.toggle('active', i === currentPhase));
            const info = phaseDetails[currentPhase];
            if (phaseGateBadge) phaseGateBadge.textContent = info.badge;
            if (phaseInspectorTitle) phaseInspectorTitle.textContent = info.title;
            if (phaseInspectorDetail) phaseInspectorDetail.textContent = info.detail;
        };

        timelineSteps.forEach((step, idx) => {
            step.addEventListener('click', () => setPhase(idx));
        });
        if (prevPhaseBtn) prevPhaseBtn.addEventListener('click', () => setPhase(currentPhase - 1));
        if (nextPhaseBtn) nextPhaseBtn.addEventListener('click', () => setPhase(currentPhase + 1));
    }

    /* ==========================================
       6. REAL R&D PROJECT BRIEF MODAL
       ========================================== */
    const blueprintCatalog = {
        dart: {
            tag: 'NI LabVIEW • Clinical Rover (Mar 2026 – Present)',
            title: 'D.A.R.T.: Distributed Acquisition & Rover Telemetry',
            lead: 'Vishwanath Karunanithi, Asha, Karthika & Team',
            summary: 'Compact teleoperated rover payload engineered for seamless remote data acquisition and clinical triage, solving mobility restrictions of bulky stationary patient monitors.',
            specs: [
                'Miniaturized I2C medical vital-sign scanning integrated into a single mobile unit',
                'NI LabVIEW & Arduino IDE real-time telemetry and operator control loop',
                'Associated with Aadhyaa Skills Research and Development'
            ]
        },
        antolin: {
            tag: 'Industrial Edge AI • Deployed',
            title: 'Edge AI SOP Validator — Grupo Antolin',
            lead: 'SPARK R&D LABS, Vishwanath Karunanithi, Krithi, Devasimman & Team',
            summary: 'Edge AI "Digital Co-Pilot" deployed to eliminate defect leakage during high-speed Stage 3 sunvisor assembly, tracking operator hand movements across 41 manual quality checks.',
            specs: [
                'Behavioral algorithmic validation enforcing Standard Operating Procedure (SOP) compliance',
                'Overcomes human cognitive bottlenecks on high-speed assembly lines',
                'Successfully deployed industrial Edge AI system'
            ]
        },
        energy: {
            tag: 'ESP32 • NI LabVIEW • Smart Grid',
            title: 'AIoT Energy Sentinel: Cloud-Connected Grid Fault Monitor',
            lead: 'Vishwanath Karunanithi, Balaji M, Bharath Velan S & Team',
            summary: 'IoT-enabled smart distribution grid comparing voltage and current between substation and destination in real time to detect line breaks or power theft.',
            specs: [
                'Continuous substation-to-load differential telemetry via ESP32 & NI LabVIEW',
                'Automatic safety power cutoff upon line fault or tampering detection',
                'Live ThingSpeak cloud dashboard logging exact fault diagnostics'
            ]
        },
        bioguardian: {
            tag: 'MedTech • Yukti 2025 Finalist • 1st Prize Techstrom’26',
            title: 'Bio Guardian — Post-Accident Assessment',
            lead: 'Vishwanath Karunanithi, Purushothaman K.S, Senthil Nathan S & Team',
            summary: 'Integrated non-invasive health monitor measuring ECG, EEG, EMG, EOG, SpO2, and blood pressure in real time for emergency care and remote patient monitoring.',
            specs: [
                'ESP32 multi-parameter biopotential acquisition streamed to a secure cloud web dashboard',
                '1st Prize in Project Expo at Techstrom’26 (Vel Tech Multi Tech)',
                'Finalist at MoE Innovation Cell Yukti Innovation Challenge 2025 (Regional Meet Chennai)'
            ]
        },
        qnexus: {
            tag: 'Quantum AI-EDA • RIT QUANT-A-THON ’26',
            title: 'Q-NEXUS AI: Autonomous Quantum Chip Design Platform',
            lead: 'Vishwanath Karunanithi, Bharath Velan S, Poovarasan & Team',
            summary: 'Autonomous AI-EDA bridge solving manual, repetitive superconducting transmon qubit layout generation in under 5 seconds.',
            specs: [
                'End-to-end automated workflow accelerating transmon qubit cell layout consistency',
                'Built and pitched during the 36-hour RIT QUANT-A-THON ’26 (IBM & National Quantum Mission)',
                'Reduces human layout error across large-scale qubit architectures'
            ]
        },
        smartpds: {
            tag: 'STM32 + AI • 1st Prize DEXTERO ’26',
            title: 'Smart-PDS & Three-Layer Anti-Piracy Sentinel',
            lead: 'Vishwanath Karunanithi, Senthil Nathan S, Purushothaman K.S, Sam Kishore S & Team',
            summary: 'Dual hardware-AI security systems: Smart-PDS supply-chain anomaly sentinel and a 3-layer theatre anti-piracy system.',
            specs: [
                'Smart-PDS: STM32F401CC + ESP-01 Wi-Fi + 2FA (MFRC522 RFID & R307S Fingerprint) + HX711 Load Cell & NEMA 17 Stepper',
                'Anti-Piracy Detection: 3-layer prevention, traceability & AI inference; 1st Prize at DEXTERO ’26 (R.M.D. Engineering College)',
                'Real-time tampering and logistical leakage detection'
            ]
        }
    };

    document.querySelectorAll('[data-blueprint]').forEach((item) => {
        item.addEventListener('click', () => {
            const key = item.getAttribute('data-blueprint');
            const bp = blueprintCatalog[key];
            if (!bp) return;
            const listHtml = bp.specs.map((s) => `<li>${escapeHTML(s)}</li>`).join('');
            openModal(`
                <div class="modal-stack">
                    <span class="member-tag tag-blue">${escapeHTML(bp.tag)}</span>
                    <h3 class="modal-title-lg">${escapeHTML(bp.title)}</h3>
                    <p class="modal-subtitle-muted">${escapeHTML(bp.summary)}</p>
                    <div class="modal-panel-box">
                        <div class="modal-panel-heading">TECHNICAL SPECIFICATIONS</div>
                        <ul class="modal-spec-list">${listHtml}</ul>
                    </div>
                    <div class="modal-actions-row">
                        <span class="modal-subtitle-muted">Lead: <strong>${escapeHTML(bp.lead)}</strong></span>
                        <a href="#contact" class="btn btn-primary" data-close-modal>Request Similar Build</a>
                    </div>
                </div>
            `);
        });
    });

    /* ==========================================
       7. PROJECTS HUB FILTERING & CASE BRIEF MODAL
       ========================================== */
    const projFilterBtns = document.querySelectorAll('[data-proj-filter]');
    const projCards = document.querySelectorAll('[data-proj-status]');

    projFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-proj-filter');
            projFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            projCards.forEach((card) => {
                const status = card.getAttribute('data-proj-status');
                card.classList.toggle('hide', filter !== 'all' && status !== filter);
            });
        });
    });

    const projectSpecsCatalog = {
        vimal: {
            badge: 'Live Production',
            title: 'Vimal S — Personal Creative Portfolio',
            url: '/vimal-portfolio/',
            cta: 'View Project →',
            summary: 'Bespoke creative showcase designed for high visual impact, smooth media playback, and mobile-first responsiveness.',
            highlights: ['Custom-crafted brand emblem & hero video integration', 'Responsive multi-breakpoint layout with zero layout shift', 'Lightweight vanilla HTML/CSS/JS bundle for instant load']
        },
        clad: {
            badge: 'Live Production',
            title: 'CLAD Trainer — NI Assessment Platform',
            url: '/clad-trainer/',
            cta: 'Enter Portal →',
            summary: 'Interactive National Instruments LabVIEW CLAD certification training environment with live telemetry.',
            highlights: ['Structured JSON question banks with schematic diagram rendering', 'Real-time MQTT telemetry & webhook event hooks', 'Timed exam simulation and instant diagnostic answer review']
        },
        companion: {
            badge: 'Testing Stage',
            title: 'Spark Tech Companion — Campus Intelligence',
            url: '/spark-dashboard/',
            cta: 'Enter Portal →',
            summary: 'Autonomous campus intelligence and hardware-linked workflow dashboard built on React SPA architecture.',
            highlights: ['ESP32 IoT node telemetry monitoring & GTA drop-in workflows', 'Role-aware campus rosters, timetables, and fleet templates', 'Built with DPDP compliance considerations']
        },
        sparkdoc: {
            badge: 'Still in Testing',
            title: 'SparkDoc AI — Document & Form Engine',
            url: '/sparkdoc-ai/',
            cta: 'Launch Suite →',
            summary: 'Multimodal Gemini-powered enterprise studio for autonomous form completion, SIH deck synthesis, and file conversion.',
            highlights: ['Gemini multimodal document parsing with quick-action chips', 'Autonomous form extraction & smart contextual fallback engine', 'Integrated SIH slide deck generator & studio converters']
        }
    };

    document.querySelectorAll('[data-project-inspect]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-project-inspect');
            const p = projectSpecsCatalog[key];
            if (!p) return;
            const bullets = p.highlights.map((h) => `<li>${escapeHTML(h)}</li>`).join('');
            openModal(`
                <div class="modal-stack">
                    <span class="member-tag tag-blue">${escapeHTML(p.badge)}</span>
                    <h3 class="modal-title-lg">${escapeHTML(p.title)}</h3>
                    <p class="modal-subtitle-muted">${escapeHTML(p.summary)}</p>
                    <div class="modal-panel-box">
                        <div class="modal-panel-heading">SYSTEM HIGHLIGHTS</div>
                        <ul class="modal-spec-list">${bullets}</ul>
                    </div>
                    <div class="modal-actions-end">
                        <a href="${escapeHTML(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer" class="project-launch-link">${escapeHTML(p.cta)}</a>
                    </div>
                </div>
            `);
        });
    });

    /* ==========================================
       8. CONTACT FORM, COPY & DISCOVERY MODAL
       ========================================== */
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const val = btn.getAttribute('data-copy');
            try {
                await navigator.clipboard.writeText(val);
                showToast(`Copied: ${val}`);
            } catch (_) {
                showToast(val);
            }
        });
    });

    const domainChips = document.querySelectorAll('#domainChipGroup .domain-chip');
    const selectedDomainsField = document.getElementById('selectedDomainsField');
    if (domainChips.length && selectedDomainsField) {
        domainChips.forEach((chip) => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
                const active = Array.from(domainChips)
                    .filter((c) => c.classList.contains('selected'))
                    .map((c) => c.getAttribute('data-domain'));
                selectedDomainsField.value = active.length ? active.join(', ') : 'General R&D';
            });
        });
    }

    const enrollLabviewBtn = document.getElementById('enrollLabviewBtn');
    if (enrollLabviewBtn) {
        enrollLabviewBtn.addEventListener('click', () => {
            const labviewChip = document.querySelector('#domainChipGroup .domain-chip[data-domain="LabVIEW Training (Tamil / Telugu)"]');
            if (labviewChip && !labviewChip.classList.contains('selected')) {
                labviewChip.classList.add('selected');
                const active = Array.from(domainChips)
                    .filter((c) => c.classList.contains('selected'))
                    .map((c) => c.getAttribute('data-domain'));
                if (selectedDomainsField) selectedDomainsField.value = active.join(', ');
            }

            const reqBox = document.getElementById('cRequirement');
            if (reqBox && !reqBox.value.trim()) {
                reqBox.value = 'Interested in LabVIEW & NI CLAD Training (with post-class training manual).\nPreferred mode (Online / Offline): \nPreferred language (Tamil / Telugu / English): ';
            }

            const contactSec = document.getElementById('contact');
            if (contactSec) {
                contactSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            setTimeout(() => {
                const nameInput = document.getElementById('cName');
                if (nameInput) nameInput.focus({ preventScroll: true });
            }, 450);
            showToast('LabVIEW Training (Tamil / Telugu) selected in inquiry form');
        });
    }

    const openDiscoveryBtn = document.getElementById('openDiscoveryBtn');
    if (openDiscoveryBtn) {
        openDiscoveryBtn.addEventListener('click', () => {
            openModal(`
                <div class="modal-stack">
                    <span class="member-tag tag-blue">Discovery Call</span>
                    <h3 class="modal-title-lg">Schedule an Engineering Walkthrough</h3>
                    <p class="modal-subtitle-muted">Select your primary topic and preferred window. We will pre-fill the inquiry form or draft a direct email to <strong>spark12labs@gmail.com</strong>.</p>
                    <div class="form-group">
                        <label for="discTopic">PRIMARY ENGINEERING TOPIC</label>
                        <select id="discTopic">
                            <option value="AI & Edge Vision System">AI &amp; Edge Vision System</option>
                            <option value="Embedded Firmware & IoT Nodes">Embedded Firmware &amp; IoT Nodes</option>
                            <option value="Custom Multi-Layer PCB & Power">Custom Multi-Layer PCB &amp; Power</option>
                            <option value="Full-Stack Web / Cloud Platform">Full-Stack Web / Cloud Platform</option>
                            <option value="3D CAD & Industrial Prototyping">3D CAD &amp; Industrial Prototyping</option>
                            <option value="LabVIEW Training - Online/Offline (Tamil / Telugu / English)">LabVIEW Training &mdash; Online/Offline (Tamil / Telugu / English)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="discWindow">PREFERRED TIME WINDOW (IST)</label>
                        <select id="discWindow">
                            <option value="Morning (10:00 AM - 12:30 PM IST)">Morning (10:00 AM - 12:30 PM IST)</option>
                            <option value="Afternoon (2:00 PM - 5:00 PM IST)">Afternoon (2:00 PM - 5:00 PM IST)</option>
                            <option value="Evening (6:00 PM - 8:30 PM IST)">Evening (6:00 PM - 8:30 PM IST)</option>
                        </select>
                    </div>
                    <div class="modal-actions-row">
                        <button type="button" id="applyDiscoveryToForm" class="btn btn-primary">Pre-Fill Form</button>
                        <a id="discoveryMailtoLink" href="mailto:spark12labs@gmail.com?subject=Discovery%20Call%20Request%20-%20SPARK%20R%26D%20LABS" class="btn btn-secondary">Email Directly &rarr;</a>
                    </div>
                </div>
            `);

            const topicSel = document.getElementById('discTopic');
            const winSel = document.getElementById('discWindow');
            const mailLink = document.getElementById('discoveryMailtoLink');
            const applyBtn = document.getElementById('applyDiscoveryToForm');

            const syncMailto = () => {
                const subject = encodeURIComponent(`Discovery Call Request: ${topicSel.value}`);
                const body = encodeURIComponent(`Hello SPARK R&D LABS,\n\nI would like to schedule a discovery call.\nTopic: ${topicSel.value}\nPreferred Window: ${winSel.value}\n\nProject notes:\n`);
                mailLink.href = `mailto:spark12labs@gmail.com?subject=${subject}&body=${body}`;
            };

            topicSel.addEventListener('change', syncMailto);
            winSel.addEventListener('change', syncMailto);
            syncMailto();

            applyBtn.addEventListener('click', () => {
                const reqBox = document.getElementById('cRequirement');
                if (reqBox) {
                    reqBox.value = `Discovery Call Request\nTopic: ${topicSel.value}\nPreferred Window: ${winSel.value}\n\nProject details: `;
                    reqBox.focus();
                }
                closeModal();
                showToast('Discovery call details added to the form');
            });
        });
    }

    const commandForm = document.getElementById('commandForm');
    const budgetSlider = document.getElementById('cBudget');
    const budgetDisplay = document.getElementById('budgetDisplay');
    const budgets = [
        'Under ₹5 Lakhs',
        '₹5 Lakhs - ₹10 Lakhs',
        '₹10 Lakhs - ₹25 Lakhs',
        '₹25 Lakhs - ₹50 Lakhs',
        'Over ₹50 Lakhs'
    ];

    if (budgetSlider && budgetDisplay) {
        const updateBudgetLabel = () => {
            const idx = Math.max(0, Math.min(budgets.length - 1, Number(budgetSlider.value) - 1));
            budgetDisplay.textContent = budgets[idx];
        };
        budgetSlider.addEventListener('input', updateBudgetLabel);
        updateBudgetLabel();
    }

    if (commandForm) {
        let lastSubmitTime = 0;

        commandForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const botField = commandForm.querySelector('input[name="botcheck"]');
            if (botField && botField.checked) {
                return;
            }

            const now = Date.now();
            if (now - lastSubmitTime < 15000) {
                showToast('Please wait a few seconds before submitting again.');
                return;
            }

            const nameEl = document.getElementById('cName');
            const emailEl = document.getElementById('cEmail');
            const companyEl = document.getElementById('cCompany');
            const reqEl = document.getElementById('cRequirement');

            const nameVal = nameEl ? nameEl.value.trim() : '';
            const emailVal = emailEl ? emailEl.value.trim() : '';
            const companyVal = companyEl ? companyEl.value.trim() : '';
            const reqVal = reqEl ? reqEl.value.trim() : '';
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!nameVal || !emailPattern.test(emailVal) || !companyVal || reqVal.length < 10) {
                showToast('Please complete all required fields with a valid email and project details.');
                return;
            }

            const btnSubmit = commandForm.querySelector('.btn-submit');
            const textEl = btnSubmit.querySelector('.btn-text');
            const origText = textEl.textContent;
            const rawBudget = budgetSlider ? Number(budgetSlider.value) - 1 : 1;
            const selectedBudget = budgets[rawBudget] || budgets[1];

            const formData = new FormData(commandForm);
            formData.set('Operator Name', nameVal);
            formData.set('Telemetry Email', emailVal);
            formData.set('Organization', companyVal);
            formData.set('Project Requirement', reqVal);
            formData.set('subject', 'SPARK R&D Labs — New Project Inquiry');
            formData.set('Budget', selectedBudget);

            textEl.textContent = 'Submitting...';
            btnSubmit.disabled = true;

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: formData
                });
                const data = await response.json();

                if (data.success) {
                    lastSubmitTime = Date.now();
                    textEl.textContent = 'Inquiry Submitted ✓';
                    btnSubmit.style.background = 'var(--brand-emerald)';
                    btnSubmit.style.color = '#ffffff';
                    showToast('Thank you — your project inquiry has been sent.');
                    commandForm.reset();
                    domainChips.forEach((c) => c.classList.remove('selected'));
                    if (selectedDomainsField) selectedDomainsField.value = 'General R&D';
                    if (budgetDisplay) budgetDisplay.textContent = budgets[1];
                } else {
                    throw new Error(data.message || 'Web3Forms rejected the request');
                }
            } catch (error) {
                console.error('[SPARK] Submit error:', error.message);
                textEl.textContent = 'Error — Try Again';
                btnSubmit.style.background = '#ef4444';
                btnSubmit.style.color = '#fff';
                showToast('Submission failed — please check connection or email spark12labs@gmail.com');
            } finally {
                btnSubmit.disabled = false;
                setTimeout(() => {
                    textEl.textContent = origText;
                    btnSubmit.style.background = '';
                    btnSubmit.style.color = '';
                }, 3400);
            }
        });
    }
});
