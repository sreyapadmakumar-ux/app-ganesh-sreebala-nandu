// GLOBAL DATA MATRICES STORAGE
let teamsData = {}; 
let fixturesCollection = [];

// Form Inputs and Toggles
const matchForm = document.getElementById('match-entry-form');
const fixtureForm = document.getElementById('fixture-generation-form');
const rainToggle = document.getElementById('rain-toggle');

const teamAInput = document.getElementById('team-a-input');
const teamBInput = document.getElementById('team-b-input');
const scoreAInput = document.getElementById('score-a-input');
const scoreBInput = document.getElementById('score-b-input');
const fixtureTimeInput = document.getElementById('fixture-time-input');

// Layout Container Blocks
const tableBody = document.getElementById('points-table-body');
const fixturesContainer = document.getElementById('fixtures-timeline-container');
const historyBox = document.getElementById('history-logs-box');

// Content Placeholders Hooks
const emptyTablePlaceholder = document.getElementById('empty-table-placeholder');
const emptyFixturesPlaceholder = document.getElementById('empty-fixtures-placeholder');
const emptyHistoryPlaceholder = document.getElementById('empty-history-placeholder');

// Rain Switch state handling modifier controller
rainToggle.addEventListener('change', () => {
    if(rainToggle.checked) {
        scoreAInput.value = "0"; scoreBInput.value = "0";
        scoreAInput.disabled = true; scoreBInput.disabled = true;
        scoreAInput.classList.add('opacity-40'); scoreBInput.classList.add('opacity-40');
    } else {
        scoreAInput.disabled = false; scoreBInput.disabled = false;
        scoreAInput.classList.remove('opacity-40'); scoreBInput.classList.remove('opacity-40');
    }
});

// 1. MODULE INTERACTION: CREATING A NEW FUTURE FIXTURE
fixtureForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const teamA = teamAInput.value.trim();
    const teamB = teamBInput.value.trim();
    const matchTime = fixtureTimeInput.value.trim();

    if(teamA.toLowerCase() === teamB.toLowerCase()) {
        alert("Teams cannot play against themselves. Change team naming configurations.");
        return;
    }

    if(emptyFixturesPlaceholder) emptyFixturesPlaceholder.remove();

    const fixtureId = Date.now();
    const fixtureObj = { id: fixtureId, teamA, teamB, time: matchTime };
    fixturesCollection.push(fixtureObj);

    // Build Fixture Element Card layout
    const card = document.createElement('div');
    card.id = `fix-${fixtureId}`;
    card.className = 'animate-item-card bg-[#1c1a24] border border-[#262335] p-4 rounded-xl flex flex-col justify-between gap-3';
    card.innerHTML = `
        <div class="flex flex-col gap-1">
            <span class="text-[10px] font-mono tracking-wider font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                <i class="fa-solid fa-clock"></i> ${matchTime}
            </span>
            <div class="text-sm font-semibold tracking-wide text-gray-200 flex items-center gap-2 mt-1">
                <span>${teamA}</span> <span class="text-xs text-gray-600 font-bold">vs</span> <span>${teamB}</span>
            </div>
        </div>
        <button onclick="injectFixtureToScorer(${fixtureId})" class="w-full text-center bg-cyan-600/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500 hover:text-white transition font-bold text-xs py-2 rounded-lg cursor-pointer">
            <i class="fa-solid fa-pen-to-square mr-1"></i> Update Score / Settle
        </button>
    `;

    fixturesContainer.appendChild(card);
    fixtureForm.reset();
});

// 2. TRIGGER INTERACTION: AUTOMATICALLY INJECTING A SCHEDULED FIXTURE INTO FORM
window.injectFixtureToScorer = function(id) {
    const target = fixturesCollection.find(f => f.id === id);
    if(!target) return;

    // Feed attributes into active evaluation input text areas
    teamAInput.value = target.teamA;
    teamBInput.value = target.teamB;
    scoreAInput.value = "";
    scoreBInput.value = "";
    scoreAInput.focus();

    // Remove item layout card node gracefully from timeline grid
    document.getElementById(`fix-${id}`).remove();
    fixturesCollection = fixturesCollection.filter(f => f.id !== id);
    
    if(fixturesContainer.children.length === 0) {
        fixturesContainer.appendChild(emptyFixturesPlaceholder);
    }
};

// 3. RESULTS INTERACTION MODULE: COMMITTING THE COMPUTED EVALUATION VALUES
matchForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const teamAName = teamAInput.value.trim();
    const teamBName = teamBInput.value.trim();
    const scoreA = parseInt(scoreAInput.value) || 0;
    const scoreB = parseInt(scoreBInput.value) || 0;
    const isPostponed = rainToggle.checked;

    if(teamAName.toLowerCase() === teamBName.toLowerCase()) {
        alert("A team cannot play against itself.");
        return;
    }

    initializeTeamState(teamAName);
    initializeTeamState(teamBName);

    if (isPostponed) {
        // Rain Calculation Engine Points Split
        teamsData[teamAName].played += 1; teamsData[teamAName].postponed += 1; teamsData[teamAName].points += 1;
        teamsData[teamBName].played += 1; teamsData[teamBName].postponed += 1; teamsData[teamBName].points += 1;
        recordMatchLog(teamAName, teamBName, 0, 0, true);
    } else {
        // Standard Match Finalization Logic
        teamsData[teamAName].played += 1;
        teamsData[teamBName].played += 1;

        if (scoreA > scoreB) {
            teamsData[teamAName].won += 1; teamsData[teamAName].points += 3;
            teamsData[teamBName].lost += 1;
        } else if (scoreB > scoreA) {
            teamsData[teamBName].won += 1; teamsData[teamBName].points += 3;
            teamsData[teamAName].lost += 1;
        } else {
            teamsData[teamAName].drawn += 1; teamsData[teamAName].points += 1;
            teamsData[teamBName].drawn += 1; teamsData[teamBName].points += 1;
        }
        recordMatchLog(teamAName, teamBName, scoreA, scoreB, false);
    }

    recompilePointsTableUI();
    
    // Clear and restore forms parameters components default configurations
    matchForm.reset();
    rainToggle.checked = false;
    scoreAInput.disabled = false; scoreBInput.disabled = false;
    scoreAInput.classList.remove('opacity-40'); scoreBInput.classList.remove('opacity-40');
});

function initializeTeamState(teamName) {
    if (!teamsData[teamName]) {
        teamsData[teamName] = { name: teamName, played: 0, won: 0, drawn: 0, lost: 0, postponed: 0, points: 0 };
    }
}

function recordMatchLog(teamA, teamB, scoreA, scoreB, isRainOut) {
    if(emptyHistoryPlaceholder) emptyHistoryPlaceholder.remove();

    const card = document.createElement('div');
    card.className = 'animate-item-card bg-[#0f0e15] border border-[#262335] rounded-xl p-4 flex items-center justify-between shadow';

    if (isRainOut) {
        card.innerHTML = `
            <div class="flex flex-col gap-0.5">
                <div class="text-xs font-semibold text-gray-300">${teamA} vs ${teamB}</div>
            </div>
            <div class="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20"><i class="fa-solid fa-cloud-showers-heavy"></i> Rain Washout</div>`;
    } else {
        card.innerHTML = `
            <div class="text-xs font-semibold text-gray-300">${teamA} vs ${teamB}</div>
            <div class="font-mono font-bold text-xs bg-[#161420] px-2.5 py-1 rounded border border-[#262335] text-gray-200">${scoreA} - ${scoreB}</div>`;
    }
    historyBox.insertBefore(card, historyBox.firstChild);
}

function recompilePointsTableUI() {
    if(emptyTablePlaceholder) emptyTablePlaceholder.remove();
    tableBody.innerHTML = '';

    let sortedTeams = Object.values(teamsData);
    sortedTeams.sort((a, b) => b.points !== a.points ? b.points - a.points : b.won - a.won);

    sortedTeams.forEach(team => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-[#1c1a24]/40 transition text-center text-sm border-b border-[#262335]/30';
        row.innerHTML = `
            <td class="py-3 pl-4 text-left font-bold text-gray-200 max-w-[140px] truncate">${team.name}</td>
            <td class="py-3 font-mono text-xs text-gray-400">${team.played}</td>
            <td class="py-3 font-mono text-xs text-green-500/80">${team.won}</td>
            <td class="py-3 font-mono text-xs text-gray-400">${team.drawn}</td>
            <td class="py-3 font-mono text-xs text-red-500/60">${team.lost}</td>
            <td class="py-3 font-mono text-xs text-cyan-400/80">${team.postponed}</td>
            <td class="py-3 pr-4 font-mono font-bold text-white text-base">${team.points}</td>
        `;
        tableBody.appendChild(row);
    });
}