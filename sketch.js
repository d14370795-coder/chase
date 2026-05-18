let survivor;
let hunter;
let generators = [];
let escapeGate;
let gameState = "PLAYING"; 
let gensFixed = 0;

function setup() {
  createCanvas(800, 600);
  // 建立兩位玩家，並傳入不同的控制設定
  survivor = new Player(100, 100, color(0, 150, 255), "WASD");
  hunter = new Player(700, 500, color(255, 50, 50), "ARROWS");
  
  for (let i = 0; i < 3; i++) {
    generators.push(new Generator(random(100, 700), random(100, 500)));
  }
  
  escapeGate = { x: 750, y: 250, w: 40, h: 100, active: false };
}

function draw() {
  background(25); 

  if (gameState === "PLAYING") {
    // 繪製與檢查發電機
    for (let gen of generators) {
      gen.show();
      gen.checkFix(survivor);
    }

    gensFixed = generators.filter(g => g.fixed).length;
    if (gensFixed === 3) escapeGate.active = true;

    drawGate();

    // 更新兩位玩家位置
    survivor.update();
    hunter.update();

    // 繪製心跳範圍 (監管者靠近時求生者閃爍)
    let d = dist(survivor.x, survivor.y, hunter.x, hunter.y);
    if (d < 200) {
      fill(255, 0, 0, map(d, 0, 200, 150, 0));
      ellipse(survivor.x, survivor.y, 40);
    }

    survivor.show();
    hunter.show();

    // 碰撞偵測 (監管者抓到求生者)
    if (d < 25) {
      gameState = "HUNTER_WIN";
    }

    // 逃脫偵測
    if (escapeGate.active && survivor.x > escapeGate.x) {
      gameState = "SURVIVOR_WIN";
    }

    // UI
    drawUI();
  } else {
    showEndScreen();
  }
}

function drawUI() {
  fill(255);
  noStroke();
  textSize(16);
  text(`[P1 WASD] 修復進度: ${gensFixed} / 3`, 20, 30);
  text(`[P2 方向鍵] 追逐求生者！`, 20, 55);
}

function drawGate() {
  if (escapeGate.active) fill(0, 255, 100);
  else fill(60);
  rect(escapeGate.x, escapeGate.y, escapeGate.w, escapeGate.h);
}

function showEndScreen() {
  textAlign(CENTER);
  textSize(50);
  if (gameState === "SURVIVOR_WIN") {
    fill(0, 150, 255);
    text("求生者 逃脫成功！", width/2, height/2);
  } else {
    fill(255, 50, 50);
    text("監管者 勝利！", width/2, height/2);
  }
  textSize(20);
  fill(255);
  text("點擊畫面重新對戰", width/2, height/2 + 60);
}

function mousePressed() {
  if (gameState !== "PLAYING") {
    gameState = "PLAYING";
    setup();
  }
}

// --- 通用的玩家類別 ---

class Player {
  constructor(x, y, col, controlType) {
    this.x = x;
    this.y = y;
    this.size = 25;
    this.speed = 4;
    this.col = col;
    this.controlType = controlType;
  }

  update() {
    if (this.controlType === "WASD") {
      if (keyIsDown(65)) this.x -= this.speed; // A
      if (keyIsDown(68)) this.x += this.speed; // D
      if (keyIsDown(87)) this.y -= this.speed; // W
      if (keyIsDown(83)) this.y += this.speed; // S
    } else if (this.controlType === "ARROWS") {
      if (keyIsDown(LEFT_ARROW))  this.x -= this.speed * 0.95; // 監管者稍慢一點點保持平衡
      if (keyIsDown(RIGHT_ARROW)) this.x += this.speed * 0.95;
      if (keyIsDown(UP_ARROW))    this.y -= this.speed * 0.95;
      if (keyIsDown(DOWN_ARROW))  this.y += this.speed * 0.95;
    }
    
    this.x = constrain(this.x, this.size/2, width - this.size/2);
    this.y = constrain(this.y, this.size/2, height - this.size/2);
  }

  show() {
    fill(this.col);
    stroke(255);
    rectMode(CENTER);
    rect(this.x, this.y, this.size, this.size, 5);
  }
}

class Generator {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.progress = 0;
    this.fixed = false;
  }

  show() {
    if (this.fixed) {
      fill(255, 255, 0);
    } else {
      fill(100);
    }
    rectMode(CENTER);
    rect(this.x, this.y, 40, 40);
    
    if (this.progress > 0 && !this.fixed) {
      fill(0, 255, 0);
      rect(this.x, this.y - 35, map(this.progress, 0, 100, 0, 40), 8);
    }
  }

  checkFix(p) {
    if (!this.fixed && dist(p.x, p.y, this.x, this.y) < 40) {
      this.progress += 0.4; 
      if (this.progress >= 100) this.fixed = true;
    }
  }
}