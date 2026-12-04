/**
 * Interactive Homepage Showcase Modules:
 * 1. Hero workspace preview tabs
 * 2. Project Builder preset demo
 * 3. GreenTrack 4-stage interactive transformation demo
 * 4. FAQ interactive accordion
 */

const HERO_TABS = {
    blueprint: `
        <div class="hp-panel">
            <span class="hp-label">Project Idea (Sample)</span>
            <h3 class="hp-title">GreenTrack — Campus Carbon Tracker</h3>
            <p class="hp-text">Help students log daily commute & dorm energy habits and compare department impact.</p>
        </div>
        <div class="hp-panel">
            <span class="hp-label">Project Analysis</span>
            <p class="hp-text"><strong>Scope:</strong> 36-hour MVP · <strong>Users:</strong> Students & Eco Clubs</p>
            <div class="hp-chip-row">
                <span class="hp-chip">Beginner-Friendly</span>
                <span class="hp-chip">High Impact</span>
            </div>
        </div>
        <div class="hp-panel">
            <span class="hp-label">Technical Blueprint</span>
            <ul class="hp-list">
                <li class="hp-list-item"><span>Carbon Emission Calculator</span><span class="hp-status">Core API</span></li>
                <li class="hp-list-item"><span>Campus Department Feed</span><span class="hp-status">UI Module</span></li>
            </ul>
        </div>
        <div class="hp-panel">
            <span class="hp-label">Recommended Stack</span>
            <div class="hp-chip-row">
                <span class="hp-chip">React</span>
                <span class="hp-chip">FastAPI</span>
                <span class="hp-chip">PostgreSQL</span>
                <span class="hp-chip">Chart.js</span>
            </div>
        </div>
        <div class="hp-panel hp-panel--full">
            <div class="hp-team-row">
                <div>
                    <span class="hp-label">Milestones &amp; Team Collaboration (Illustrative)</span>
                    <p class="hp-text">M1 Wireframes → M2 API Schema → M3 Live Demo Pitch</p>
                </div>
                <div class="hp-chip-row">
                    <span class="hp-member-pill"><span class="hp-member-dot">F</span>Frontend</span>
                    <span class="hp-member-pill"><span class="hp-member-dot">B</span>Backend</span>
                    <span class="hp-member-pill"><span class="hp-member-dot">U</span>UI/UX</span>
                </div>
            </div>
        </div>
    `,
    milestones: `
        <div class="hp-panel hp-panel--full">
            <span class="hp-label">Project Milestones (Illustrative Schedule)</span>
            <ul class="hp-list">
                <li class="hp-list-item"><span>01 · Problem Framing &amp; Data Schema</span><span class="hp-status">Completed</span></li>
                <li class="hp-list-item"><span>02 · Carbon Calculation Endpoint &amp; Auth</span><span class="hp-status">In Progress</span></li>
                <li class="hp-list-item"><span>03 · Campus Analytics &amp; Pitch Deck</span><span class="hp-status">Upcoming</span></li>
            </ul>
        </div>
        <div class="hp-panel hp-panel--full">
            <span class="hp-label">Deliverable Checklist</span>
            <p class="hp-text">Each blueprint breaks large ideas into realistic weekend tasks with clear owners and priorities.</p>
        </div>
    `,
    team: `
        <div class="hp-panel hp-panel--full">
            <span class="hp-label">Team Collaboration Roles (Sample Roster)</span>
            <ul class="hp-list">
                <li class="hp-list-item"><span>Frontend Developer · React &amp; Charts UI</span><span class="hp-status">Assigned</span></li>
                <li class="hp-list-item"><span>Backend Developer · FastAPI &amp; PostgreSQL</span><span class="hp-status">Assigned</span></li>
                <li class="hp-list-item"><span>Designer / Presenter · Figma &amp; Pitch Flow</span><span class="hp-status">Open Role</span></li>
            </ul>
        </div>
        <div class="hp-panel hp-panel--full">
            <span class="hp-label">Shared Workspace Alignment</span>
            <p class="hp-text">Keep tasks, tech stack decisions, and learning docs synchronized across your team.</p>
        </div>
    `
};

const BUILDER_PRESETS = {
    own: {
        input: 'Build a lightweight accessibility checker for student club websites.',
        domain: 'Web Development · Beginner',
        modules: ['DOM Contrast Audit', 'Keyboard Nav Report', 'Export Checklist'],
        stack: ['HTML5', 'TypeScript', 'Playwright']
    },
    template: {
        input: 'Campus food surplus alert board connecting dining halls and volunteers.',
        domain: 'Social Impact · Intermediate',
        modules: ['Surplus Feed', 'Pickup Time Slots', 'Volunteer Alerts'],
        stack: ['React', 'Node.js', 'PostgreSQL']
    }
};

const GREENTRACK_STAGES = {
    idea: {
        label: 'Stage 01 · Idea',
        heading: 'Track campus carbon footprint',
        summary: 'Students want a practical way to measure commute emissions, dorm energy choices, and campus sustainability challenges without complex spreadsheets.',
        points: [
            'Problem: Campus sustainability initiatives lack visible daily student feedback.',
            'Target Users: College students, sustainability clubs, and hostel teams.',
            'Core Goal: Turn everyday transit and energy logs into clear, actionable metrics.'
        ],
        sideTitle: 'Sample Concept Scope',
        sideItems: ['Domain: Environment', 'Target Build: 4-week student project', 'Difficulty: Beginner–Intermediate']
    },
    blueprint: {
        label: 'Stage 02 · Blueprint',
        heading: 'Features, architecture and technology stack',
        summary: 'The Project Builder structures the concept into modular screens, backend endpoints, and a balanced tech stack.',
        points: [
            'Core Features: Daily commute logger, CO2 estimator, campus leaderboard.',
            'Architecture: REST API backend paired with a responsive client dashboard.',
            'Database Entities: Users, ActivityLogs, EmissionFactors, CampusTeams.'
        ],
        sideTitle: 'Recommended Tech Stack',
        sideItems: ['Frontend: React + Chart.js', 'Backend: Python + Flask', 'Database: PostgreSQL / SQLite']
    },
    team: {
        label: 'Stage 03 · Team & Resources',
        heading: 'Required skills, team roles and learning resources',
        summary: 'Identifies the exact roles needed to build GreenTrack and links verified documentation for every stack layer.',
        points: [
            'Frontend Role: Activity logging UI, charts, responsive layout.',
            'Backend Role: Emission calculation routes and database persistence.',
            'Curated Docs: Flask Quickstart, PostgreSQL Docs, MDN Fetch API.'
        ],
        sideTitle: 'Sample Team Breakdown',
        sideItems: ['1 Frontend Developer', '1 Backend Developer', '1 UI/UX & Pitch Lead']
    },
    execution: {
        label: 'Stage 04 · Execution',
        heading: 'Tasks, milestones and project progress',
        summary: 'In Project Workspace, the blueprint converts into prioritized tasks, realistic deadlines, and milestone tracking.',
        points: [
            'Milestone 1 (Completed): Wireframes and emission factor formula verified.',
            'Milestone 2 (In Progress): Commute log API and department summary chart.',
            'Milestone 3 (Upcoming): Seeded sample demo data and 3-minute pitch.'
        ],
        sideTitle: 'Illustrative Progress Snapshot',
        sideItems: ['Tasks Completed: 8 / 12 (Sample)', 'Active Sprint: Backend & Charts', 'Next Deadline: Friday Demo Freeze']
    }
};

export function initShowcaseInteractions() {
    initHeroTabs();
    initBuilderPresetDemo();
    initGreenTrackDemo();
    initFaqAccordion();
}

function initHeroTabs() {
    const body = document.getElementById('heroProductBody');
    const tabs = Array.from(document.querySelectorAll('[data-hero-tab]'));
    if (!body || tabs.length === 0) return;

    const renderTab = (key) => {
        body.innerHTML = HERO_TABS[key] || HERO_TABS.blueprint;
        tabs.forEach((tab) => {
            const isSelected = tab.dataset.heroTab === key;
            tab.classList.toggle('is-active', isSelected);
            tab.setAttribute('aria-selected', String(isSelected));
        });
    };

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            renderTab(tab.dataset.heroTab || 'blueprint');
        });
    });

    renderTab('blueprint');
}

function initBuilderPresetDemo() {
    const presetButtons = Array.from(document.querySelectorAll('[data-builder-preset]'));
    const inputText = document.getElementById('builderPresetInput');
    const domainText = document.getElementById('builderPresetDomain');
    const modulesList = document.getElementById('builderPresetModules');
    const stackRow = document.getElementById('builderPresetStack');

    if (presetButtons.length === 0 || !inputText || !domainText || !modulesList || !stackRow) return;

    const renderPreset = (key) => {
        const data = BUILDER_PRESETS[key] || BUILDER_PRESETS.own;
        inputText.textContent = data.input;
        domainText.textContent = data.domain;
        modulesList.innerHTML = data.modules.map((item) => `<li class="hp-list-item"><span>${item}</span><span class="hp-status">Planned</span></li>`).join('');
        stackRow.innerHTML = data.stack.map((tech) => `<span class="hp-chip">${tech}</span>`).join('');

        presetButtons.forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.builderPreset === key);
        });
    };

    presetButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            renderPreset(btn.dataset.builderPreset || 'own');
        });
    });

    renderPreset('own');
}

function initGreenTrackDemo() {
    const stageButtons = Array.from(document.querySelectorAll('[data-greentrack-stage]'));
    const panel = document.getElementById('greenTrackDetailPanel');
    if (stageButtons.length === 0 || !panel) return;

    const renderStage = (key) => {
        const stage = GREENTRACK_STAGES[key] || GREENTRACK_STAGES.idea;
        const pointsHtml = stage.points.map((pt) => `<li class="stage-detail-item">${pt}</li>`).join('');
        const sideHtml = stage.sideItems.map((item) => `<li class="stage-detail-item">${item}</li>`).join('');

        panel.innerHTML = `
            <div>
                <span class="hp-label">${stage.label}</span>
                <h3 class="hp-title" style="font-size: 1.2rem; margin: 6px 0 8px;">${stage.heading}</h3>
                <p class="hp-text" style="margin-bottom: 16px;">${stage.summary}</p>
                <ul class="stage-detail-panel__list">${pointsHtml}</ul>
            </div>
            <div>
                <span class="hp-label">${stage.sideTitle}</span>
                <ul class="stage-detail-panel__list" style="margin-top: 10px;">${sideHtml}</ul>
            </div>
        `;

        stageButtons.forEach((btn) => {
            const isSelected = btn.dataset.greentrackStage === key;
            btn.classList.toggle('is-active', isSelected);
            btn.setAttribute('aria-selected', String(isSelected));
        });
    };

    stageButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            renderStage(btn.dataset.greentrackStage || 'idea');
        });
    });

    renderStage('idea');
}

function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (items.length === 0) return;

    items.forEach((item) => {
        const trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            const isCurrentlyOpen = item.classList.contains('is-open');

            items.forEach((other) => {
                other.classList.remove('is-open');
                const otherBtn = other.querySelector('.faq-trigger');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            });

            if (!isCurrentlyOpen) {
                item.classList.add('is-open');
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });
}
