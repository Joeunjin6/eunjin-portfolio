document.addEventListener('DOMContentLoaded', async () => {
    const projectsGrid = document.getElementById('projects-grid');
    const dataPaths = [
        'data/projects.json',
        '../data/projects.json',
    ];

    try {
        const projects = await loadProjects(dataPaths);
        renderProjects(projectsGrid, projects);
    } catch (error) {
        console.warn('외부 JSON을 탐색하지 못해 실제 프로젝트 데이터를 기본 렌더링합니다.');
        
        // 은진님의 포트폴리오 스크린샷 기반 실제 프로젝트 데이터
        const fallbackData = [
            {
                category: "AI & Computer Vision",
                title: "ONGIL - Crosswalk Assistance System",
                description: "YOLO 기반 객체 탐지 모델을 활용하여 횡단보도와 신호등 등을 인식하고, 시각장애인의 안전한 보행을 지원하는 시스템",
                tags: ["Python", "YOLO11n", "Ultralytics"],
                image: "eunjin-portfolio/web/images/ongil.png"
            },
            {
                category: "AI & Computer Vision",
                title: "STYLE - AI Outfit Recommendation Service",
                description: "컴퓨터 비전과 AI 추천 기술을 활용하여 사용자가 보유한 의류를 분석하고, 날씨와 계절, 스타일을 고려한 맞춤형 코디를 추천하는 AI 기반 패션 서비스",
                tags: ["Python", "YOLO", "OpenCV", "React"],
                image: ""
            },
            {
                category: "AI & Computer Vision & Frontend",
                title: "ZONIQ - Work Safety Integrated Control System",
                description: "컴퓨터 비전 기반 객체 탐지 기술을 활용하여 작업자의 안전을 실시간으로 모니터링하고, 작업 현장을 통합적으로 제어하는 작업안전 통합제어 시스템",
                tags: ["Python", "YOLOv8", "OpenCV", "React"],
                image: "eunjin-portfolio/web/images/zoniq2png.png"
            }
        ];
        renderProjects(projectsGrid, fallbackData);
    }
});

// JSON 파일 로드 함수
async function loadProjects(paths) {
    let lastError;
    for (const path of paths) {
        try {
            const response = await fetch(path);
            if (!response.ok) throw new Error(`${path}: ${response.status}`);
            const projects = await response.json();
            if (!Array.isArray(projects)) throw new Error(`${path}: 배열이어야 합니다.`);
            return projects;
        } catch (error) {
            lastError = error;
        }
    }
    throw lastError;
}

// 화면 렌더링 관리 함수
function renderProjects(container, projects) {
    container.innerHTML = '';
    if (projects.length === 0) {
        container.innerHTML = '<p class="empty">등록된 프로젝트가 없습니다.</p>';
        return;
    }

    const fragment = document.createDocumentFragment();
    projects.forEach(project => {
        fragment.appendChild(createProjectCard(project));
    });
    container.appendChild(fragment);
}

// 스크린샷 레이아웃에 맞춘 카드 HTML 동적 생성 함수
function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'project-card';

    // 상단 비주얼 래퍼 영역
    const imgWrapper = document.createElement('div');
    imgWrapper.className = 'project-img-wrapper';

    if (project.image) {
        const img = document.createElement('img');
        img.src = project.image;
        img.alt = project.title;
        img.addEventListener('error', () => {
            img.remove();
            imgWrapper.classList.add('project-img-placeholder');
            imgWrapper.dataset.placeholder = project.title || 'Project';
        }, { once: true });
        imgWrapper.appendChild(img);
    } else {
        imgWrapper.classList.add('project-img-placeholder');
        imgWrapper.dataset.placeholder = project.title || 'Project';
    }
    
    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'project-badge-top';
    categoryBadge.textContent = project.category || 'AI 연구';
    
    imgWrapper.appendChild(categoryBadge);

    // 하단 정보 영역
    const info = document.createElement('div');
    info.className = 'project-info';

    const title = document.createElement('h3');
    title.textContent = project.title || '제목 없는 프로젝트';

    const description = document.createElement('p');
    description.textContent = project.description || '';

    const tags = document.createElement('div');
    tags.className = 'tags';
    const projectTags = Array.isArray(project.tags) ? project.tags : [];
    projectTags.forEach(tag => {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = tag;
        tags.appendChild(badge);
    });

    info.append(title, description, tags);
    card.append(imgWrapper, info);
    
    // 클릭 시 상세 링크 이동 (데이터에 link 속성이 있을 경우)
    card.addEventListener('click', () => {
        if(project.link) window.open(project.link, '_blank');
    });

    return card;
}

// 🎵 BGM 기능
document.addEventListener('DOMContentLoaded', () => {

    const audio = new Audio('assets/music/bgm.mp3');
    audio.loop = true;
    audio.volume = 0.3;

    let isPlaying = false;

    const bgmButton = document.createElement('button');
    bgmButton.className = 'bgm-toggle';
    bgmButton.innerHTML = '🎵 BGM ON';

    document.body.appendChild(bgmButton);


    bgmButton.addEventListener('click', () => {

        if (isPlaying) {
            audio.pause();
            bgmButton.innerHTML = '🎵 BGM ON';
            isPlaying = false;

        } else {
            audio.play();
            bgmButton.innerHTML = '🔇 BGM OFF';
            isPlaying = true;
        }

    });

});