const DOM = {
    setupScreen: document.getElementById('setup-screen'),
    battleScreen: document.getElementById('battle-screen'),
    micSelectP1: document.getElementById('mic-select-p1'),
    micSelectP2: document.getElementById('mic-select-p2'),
    startBtn: document.getElementById('start-btn'),
    
    p1HpBar: document.getElementById('p1-hp'),
    p2HpBar: document.getElementById('p2-hp'),
    p1HpText: document.getElementById('p1-hp-text'),
    p2HpText: document.getElementById('p2-hp-text'),
    
    p1VolBar: document.getElementById('p1-vol'),
    p2VolBar: document.getElementById('p2-vol'),
    
    dogP1: document.getElementById('dog-p1'),
    dogP2: document.getElementById('dog-p2'),
    p1Img: document.getElementById('p1-img'),
    p2Img: document.getElementById('p2-img'),
    p1Damage: document.getElementById('p1-damage'),
    p2Damage: document.getElementById('p2-damage'),
    
    countdown: document.getElementById('countdown'),
    resultOverlay: document.getElementById('result-overlay'),
    resultText: document.getElementById('result-text'),
    restartBtn: document.getElementById('restart-btn'),
};

let p1Avatar = 'demu.png';
let p2Avatar = 'jinmao.png';

// 初始化头像选择
function initAvatarSelection() {
    const p1Btns = document.querySelectorAll('#avatar-p1 .avatar-btn');
    const p2Btns = document.querySelectorAll('#avatar-p2 .avatar-btn');
    
    p1Btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            p1Btns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            p1Avatar = e.target.dataset.img;
        });
    });
    
    p2Btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            p2Btns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            p2Avatar = e.target.dataset.img;
        });
    });
}

let audioCtx = null;
let p1Analyser = null;
let p2Analyser = null;
let p1Stream = null;
let p2Stream = null;

let p1Volume = 0;
let p2Volume = 0;
let p1Hp = 100;
let p2Hp = 100;

let gameInterval = null;
let drawInterval = null;
let isPlaying = false;

// 1. 获取麦克风设备列表
async function getMicrophones() {
    try {
        // 请求一次权限以获取设备标签
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioDevices = devices.filter(device => device.kind === 'audioinput');
        
        DOM.micSelectP1.innerHTML = '';
        DOM.micSelectP2.innerHTML = '';
        
        audioDevices.forEach((device, index) => {
            const label = device.label || `麦克风 ${index + 1}`;
            const option1 = new Option(label, device.deviceId);
            const option2 = new Option(label, device.deviceId);
            DOM.micSelectP1.add(option1);
            DOM.micSelectP2.add(option2);
        });
        
        // 默认让玩家2选择不同的麦克风（如果有的话）
        if (audioDevices.length > 1) {
            DOM.micSelectP2.selectedIndex = 1;
        }
    } catch (err) {
        console.error('获取麦克风失败:', err);
        alert('无法获取麦克风，请检查浏览器权限！');
    }
}

// 2. 初始化音频流
async function initAudio(deviceId, isPlayer1) {
    const stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId
            ? {
                  deviceId: { exact: deviceId },
                  echoCancellation: true,
                  noiseSuppression: true,
                  autoGainControl: true,
              }
            : {
                  echoCancellation: true,
                  noiseSuppression: true,
                  autoGainControl: true,
              },
    });

    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8; // Higher smoothing for stable reading
    source.connect(analyser);

    if (isPlayer1) {
        p1Stream = stream;
        p1Analyser = analyser;
    } else {
        p2Stream = stream;
        p2Analyser = analyser;
    }
}

// 计算音量 — 使用时域RMS，比频域更准确
function getVolume(analyser) {
    if (!analyser) return 0;
    const timeData = new Uint8Array(analyser.fftSize); // must be fftSize, not frequencyBinCount
    analyser.getByteTimeDomainData(timeData);
    let sumSquares = 0;
    for (let i = 0; i < timeData.length; i++) {
        const val = (timeData[i] - 128) / 128; // normalize to -1 to 1
        sumSquares += val * val;
    }
    const rms = Math.sqrt(sumSquares / timeData.length);
    // Scale to roughly 0–100; RMS of normal speech is ~0.05–0.3
    return Math.min(100, rms * 400);
}

// UI更新循环
function drawLoop() {
    if (!isPlaying) return;
    
    p1Volume = getVolume(p1Analyser);
    p2Volume = getVolume(p2Analyser);
    
    // 转换为百分比并限制最大值，适当放大以增加视觉效果
    const v1 = p1Volume;
    const v2 = p2Volume;
    
    DOM.p1VolBar.style.width = `${v1}%`;
    DOM.p2VolBar.style.width = `${v2}%`;
    
    // 改变柴犬大小
    DOM.dogP1.style.transform = `scale(${1 + v1/200})`;
    DOM.dogP2.style.transform = `scale(${1 + v2/200})`;
    
    drawInterval = requestAnimationFrame(drawLoop);
}

// 核心扣血逻辑 (每0.5秒)
function battleTick() {
    if (!isPlaying) return;
    
    // 设定一个最低阈值，防止底噪触发
    const threshold = 5; 
    
    if (p1Volume < threshold && p2Volume < threshold) {
        // 都不说话，不扣血
        return;
    }
    
    if (p1Volume > p2Volume) {
        // 玩家1赢
        p2Hp = Math.max(0, p2Hp - 10);
        showDamage(2);
    } else if (p2Volume > p1Volume) {
        // 玩家2赢
        p1Hp = Math.max(0, p1Hp - 10);
        showDamage(1);
    }
    // 平局不扣血
    
    updateHpUI();
    
    if (p1Hp <= 0 || p2Hp <= 0) {
        endGame();
    }
}

function showDamage(player) {
    const dog = player === 1 ? DOM.dogP1 : DOM.dogP2;
    const dmgText = player === 1 ? DOM.p1Damage : DOM.p2Damage;
    
    dog.classList.add('hit');
    dmgText.classList.remove('show');
    // 触发重绘以重新播放动画
    void dmgText.offsetWidth;
    dmgText.classList.add('show');
    
    setTimeout(() => {
        dog.classList.remove('hit');
    }, 200);
}

function updateHpUI() {
    DOM.p1HpBar.style.width = `${p1Hp}%`;
    DOM.p2HpBar.style.width = `${p2Hp}%`;
    DOM.p1HpText.innerText = p1Hp;
    DOM.p2HpText.innerText = p2Hp;
    
    if (p1Hp < 30) DOM.p1HpBar.style.background = '#f44336';
    else DOM.p1HpBar.style.background = '#4caf50';
    
    if (p2Hp < 30) DOM.p2HpBar.style.background = '#f44336';
    else DOM.p2HpBar.style.background = '#4caf50';
}

async function startGame() {
    const dev1 = DOM.micSelectP1.value;
    const dev2 = DOM.micSelectP2.value;
    
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    try {
        await initAudio(dev1, true);
        await initAudio(dev2, false);
    } catch (err) {
        alert("无法连接麦克风，请检查！");
        return;
    }
    
    // 设置头像和朝向 (确保两只狗对着叫)
    DOM.p1Img.src = `images/${p1Avatar}`;
    DOM.p2Img.src = `images/${p2Avatar}`;
    
    // 所有新提供的狗狗图片（德牧、金毛、柴犬、拉布拉多）原图均朝向左侧
    // 左侧玩家(P1)需要朝右，所以对所有图片进行翻转
    DOM.p1Img.style.transform = 'scaleX(-1)';
    // 右侧玩家(P2)需要朝左，所以对所有图片保持原样
    DOM.p2Img.style.transform = 'scaleX(1)';
    
    DOM.setupScreen.classList.remove('active');
    DOM.battleScreen.classList.add('active');
    DOM.resultOverlay.classList.add('hidden');
    
    p1Hp = 100;
    p2Hp = 100;
    updateHpUI();
    
    // 倒计时
    DOM.countdown.classList.remove('hidden');
    DOM.countdown.innerText = '3';
    await new Promise(r => setTimeout(r, 1000));
    DOM.countdown.innerText = '2';
    await new Promise(r => setTimeout(r, 1000));
    DOM.countdown.innerText = '1';
    await new Promise(r => setTimeout(r, 1000));
    DOM.countdown.innerText = 'GO!';
    await new Promise(r => setTimeout(r, 500));
    DOM.countdown.classList.add('hidden');
    
    isPlaying = true;
    drawLoop();
    gameInterval = setInterval(battleTick, 500);
}

function endGame() {
    isPlaying = false;
    clearInterval(gameInterval);
    cancelAnimationFrame(drawInterval);
    
    DOM.resultOverlay.classList.remove('hidden');
    if (p1Hp <= 0 && p2Hp <= 0) {
        DOM.resultText.innerText = "平局！";
    } else if (p1Hp <= 0) {
        DOM.resultText.innerText = "玩家 2 获胜！";
    } else {
        DOM.resultText.innerText = "玩家 1 获胜！";
    }
    
    // 释放麦克风流
    if (p1Stream) p1Stream.getTracks().forEach(t => t.stop());
    if (p2Stream) p2Stream.getTracks().forEach(t => t.stop());
}

DOM.startBtn.addEventListener('click', startGame);
DOM.restartBtn.addEventListener('click', () => {
    DOM.battleScreen.classList.remove('active');
    DOM.setupScreen.classList.add('active');
});

// 初始化
getMicrophones();
initAvatarSelection();
