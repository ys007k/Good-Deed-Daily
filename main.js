// Game State & Constants
const INITIAL_STATE = {
    level: 1,
    exp: 0,
    maxExp: 100,
    streak: 0,
    lastVisitDate: null,
    missions: []
};

const MISSION_POOL = [
    { id: 1, title: '물 1L 마시기', reward: 20, icon: '💧' },
    { id: 2, title: '스트레칭 5분', reward: 25, icon: '🤸' },
    { id: 3, title: '독서 10페이지', reward: 30, icon: '📚' },
    { id: 4, title: '명상 3분', reward: 20, icon: '🧘' },
    { id: 5, title: '감사 세 줄 쓰기', reward: 35, icon: '✍️' },
    { id: 6, title: '하늘 사진 찍기', reward: 15, icon: '☁️' },
    { id: 7, title: '영양제 챙겨먹기', reward: 10, icon: '💊' },
    { id: 8, title: '창문 열고 환기하기', reward: 10, icon: '🍃' }
];

class AuraQuest {
    constructor() {
        this.state = this.loadState();
        this.init();
    }

    loadState() {
        try {
            const saved = localStorage.getItem('auraQuestState');
            if (!saved) return { ...INITIAL_STATE };
            const parsed = JSON.parse(saved);
            // 기본 구조 보장
            return { ...INITIAL_STATE, ...parsed };
        } catch (e) {
            console.error('State loading failed:', e);
            return { ...INITIAL_STATE };
        }
    }

    saveState() {
        try {
            localStorage.setItem('auraQuestState', JSON.stringify(this.state));
        } catch (e) {
            console.error('State saving failed:', e);
        }
    }

    init() {
        try {
            this.checkDateChange();

            // 미션이 없는 경우 강제 생성
            if (!this.state.missions || this.state.missions.length === 0) {
                this.generateDailyMissions();
            }

            this.updateUI();
            this.renderMissions();
            this.setupEventListeners();
            console.log('Aura Quest Initialized Successfully');
        } catch (e) {
            console.error('Initialization Error:', e);
            const missionList = document.getElementById('mission-list');
            if (missionList) {
                missionList.innerHTML = `<div style="color: #ef4444; padding: 20px;">
                    운영체제나 브라우저 환경에서 오류가 발생했습니다.<br>
                    콘솔 로그를 확인하거나 페이지를 새로고침 해주세요.
                </div>`;
            }
        }
    }

    checkDateChange() {
        const today = new Date().toLocaleDateString('ko-KR');

        if (this.state.lastVisitDate !== today) {
            // New Day
            this.state.lastVisitDate = today;
            this.generateDailyMissions();

            // Check streak logic (simple version: if yesterday missions were all done)
            // For now, just reset missions every day
        }
    }

    generateDailyMissions() {
        // Randomly pick 3 missions
        const shuffled = [...MISSION_POOL].sort(() => 0.5 - Math.random());
        this.state.missions = shuffled.slice(0, 3).map(m => ({ ...m, completed: false }));
        this.saveState();
    }

    updateUI() {
        // Stats
        document.getElementById('user-name').textContent = '영광의 탐험가';
        document.getElementById('level-badge').textContent = `LV. ${this.state.level}`;
        document.getElementById('exp-text').textContent = `${this.state.exp} / ${this.state.maxExp}`;
        document.getElementById('exp-bar').style.width = `${(this.state.exp / this.state.maxExp) * 100}%`;
        document.getElementById('streak-days').textContent = this.state.streak;
        document.getElementById('current-date').textContent = new Date().toLocaleDateString('ko-KR', {
            year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
        });
    }

    renderMissions() {
        const missionList = document.getElementById('mission-list');
        missionList.innerHTML = '';

        this.state.missions.forEach(mission => {
            const div = document.createElement('div');
            div.className = `mission-item ${mission.completed ? 'completed' : ''}`;
            div.innerHTML = `
                <div class="mission-icon">${mission.icon}</div>
                <div class="mission-content">
                    <div class="mission-title">${mission.title}</div>
                    <div class="mission-reward">+${mission.reward} Aura</div>
                </div>
                <div class="check-container">
                    ${mission.completed ? '✓' : ''}
                </div>
            `;

            if (!mission.completed) {
                div.onclick = () => this.completeMission(mission.id);
            }
            missionList.appendChild(div);
        });
    }

    completeMission(missionId) {
        const mission = this.state.missions.find(m => m.id === missionId);
        if (mission && !mission.completed) {
            mission.completed = true;
            this.gainExp(mission.reward);
            this.showSuccessModal(mission.reward);

            // Check if all done for streak
            if (this.state.missions.every(m => m.completed)) {
                this.state.streak += 1;
            }

            this.saveState();
            this.updateUI();
            this.renderMissions();
        }
    }

    gainExp(amount) {
        this.state.exp += amount;
        if (this.state.exp >= this.state.maxExp) {
            this.levelUp();
        }
    }

    levelUp() {
        this.state.level += 1;
        this.state.exp -= this.state.maxExp;
        this.state.maxExp = Math.floor(this.state.maxExp * 1.2);
        // Add level up animation/modal if needed
        alert(`축하합니다! 레벨 ${this.state.level}로 승급했습니다!`);
    }

    showSuccessModal(reward) {
        const modal = document.getElementById('success-modal');
        modal.querySelector('p').textContent = `Aura가 ${reward} 상승했습니다.`;
        modal.classList.add('active');
    }

    setupEventListeners() {
        document.getElementById('close-modal').onclick = () => {
            document.getElementById('success-modal').classList.remove('active');
        };
    }
}

// Start Game
window.onload = () => {
    new AuraQuest();
};
