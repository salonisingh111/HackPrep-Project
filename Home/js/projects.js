/**
 * Public Read-Only Explore Projects Preview
 * Allows visitors to filter sample project concepts by domain and inspect details
 * without logging in, while routing personal Save actions through auth-bridge.js.
 */

export const SAMPLE_PROJECTS = [
    {
        id: 'greentrack',
        title: 'GreenTrack',
        domain: 'Environment',
        difficulty: 'Beginner',
        description: 'Track and reduce campus carbon footprint with commute & energy logs.',
        technologies: ['Python', 'Flask', 'SQLite'],
        summary: 'Illustrative sample concept helping student teams monitor campus transport, electricity habits, and department sustainability goals.'
    },
    {
        id: 'edutrack',
        title: 'EduTrack',
        domain: 'Education',
        difficulty: 'Intermediate',
        description: 'Gamified learning platform for automated study planning and milestone streaks.',
        technologies: ['React', 'Firebase', 'Tailwind CSS'],
        summary: 'Illustrative sample concept organizing weekly syllabus blocks, peer study checkpoints, and progress milestones.'
    },
    {
        id: 'mediconnect',
        title: 'MediConnect',
        domain: 'HealthTech',
        difficulty: 'Intermediate',
        description: 'Decentralized emergency telemedicine dispatch and triage queue.',
        technologies: ['WebRTC', 'FastAPI', 'PostgreSQL'],
        summary: 'Illustrative sample concept connecting campus clinics and first responders with low-latency triage rooms.'
    },
    {
        id: 'finmate',
        title: 'FinMate',
        domain: 'FinTech',
        difficulty: 'Advanced',
        description: 'Real-time student micro-budgeting platform with anomaly alerts.',
        technologies: ['Go', 'Kafka', 'Redis'],
        summary: 'Illustrative sample concept demonstrating streaming expense categorization and threshold alerts.'
    }
];

export function initExploreProjects(openInfoModal, requestAuthRedirect) {
    const grid = document.getElementById('exploreProjectsGrid');
    const filterButtons = Array.from(document.querySelectorAll('[data-project-filter]'));

    if (!grid || filterButtons.length === 0) return;

    let activeDomain = 'All';

    const render = () => {
        grid.innerHTML = '';
        const list = activeDomain === 'All'
            ? SAMPLE_PROJECTS
            : SAMPLE_PROJECTS.filter((project) => project.domain === activeDomain);

        list.forEach((project) => {
            const card = document.createElement('article');
            card.className = 'mini-project-card';

            const techMarkup = project.technologies
                .map((tech) => `<span class="hp-chip">${tech}</span>`)
                .join('');

            card.innerHTML = `
                <div>
                    <div class="mini-project-card__top">
                        <span class="mini-project-card__domain">${project.domain}</span>
                        <span class="mini-project-card__diff">${project.difficulty}</span>
                    </div>
                    <h4 class="mini-project-card__title">${project.title}</h4>
                    <p class="mini-project-card__desc">${project.description}</p>
                </div>
                <div>
                    <div class="hp-chip-row" style="margin-bottom: 10px;">${techMarkup}</div>
                    <div class="mini-project-card__footer">
                        <button type="button" class="mini-project-card__btn" data-inspect-project="${project.id}">
                            View Concept →
                        </button>
                        <button
                            type="button"
                            class="save-icon-btn"
                            data-save-project="${project.title}"
                            aria-label="Save ${project.title} (requires login)"
                            title="Log in to save project"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    };

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeDomain = btn.dataset.projectFilter || 'All';
            filterButtons.forEach((other) => {
                const isSelected = other === btn;
                other.classList.toggle('is-active', isSelected);
                other.setAttribute('aria-selected', String(isSelected));
            });
            render();
        });
    });

    grid.addEventListener('click', (event) => {
        const inspectBtn = event.target.closest('[data-inspect-project]');
        if (inspectBtn) {
            const project = SAMPLE_PROJECTS.find((item) => item.id === inspectBtn.dataset.inspectProject);
            if (!project) return;
            openInfoModal({
                title: `${project.title} — Read-Only Concept Preview`,
                description: project.summary,
                tags: [project.domain, project.difficulty, ...project.technologies],
                notice: 'Public read-only preview. Sign in to save this concept or open it inside Project Builder.'
            });
            return;
        }

        const saveBtn = event.target.closest('[data-save-project]');
        if (saveBtn) {
            const projectTitle = saveBtn.dataset.saveProject || 'Project';
            requestAuthRedirect({
                mode: 'login',
                returnTo: '/explore-projects',
                featureName: `Save "${projectTitle}"`,
                reason: `Saving "${projectTitle}" to your personal workspace requires a HackPrep account.`
            });
        }
    });

    render();
}
