
import Phaser from "phaser";
import { burst } from "./effects.js";

const CELL = 20;
const COLS = 30;
const ROWS = 22;
const BOARD_X = 100;
const BOARD_Y = 100;

class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#0F380F");

    const { width, height } = this.scale;

    this.add.text(width / 2, 130, "RETRO SNAKE", {
      fontFamily: "monospace",
      fontSize: "48px",
      fontStyle: "bold",
      color: "#9BBC0F"
    }).setOrigin(0.5);

    this.add.text(width / 2, 185, "8-BIT ARCADE EDITION", {
      fontFamily: "monospace",
      fontSize: "15px",
      color: "#8BAC0F"
    }).setOrigin(0.5);

    // 像素蛇裝飾
    const snake = this.add.graphics();

    [0, 1, 2, 3].forEach(i => {
      snake.fillStyle(0x9BBC0F, 1);
      snake.fillRect(width / 2 - 75 + i * 32, 280, 26, 26);
    });

    // 蘋果裝飾
    this.add.rectangle(width / 2 + 110, 293, 24, 24, 0xD95763);
    this.add.rectangle(width / 2 + 110, 278, 7, 8, 0x8BAC0F);

    const button = this.add.text(width / 2, 405, "[ START GAME ]", {
      fontFamily: "monospace",
      fontSize: "24px",
      fontStyle: "bold",
      color: "#9BBC0F",
      backgroundColor: "#306230",
      padding: { x: 20, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on("pointerover", () => button.setColor("#FFFFFF"));
    button.on("pointerout", () => button.setColor("#9BBC0F"));
    button.on("pointerdown", () => {
      this.scene.start("GameScene");
    });

    this.add.text(width / 2, 485, "PRESS START TO PLAY", {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#8BAC0F"
    }).setOrigin(0.5);

    this.add.text(width / 2, 530, "1 PLAYER - ARCADE EDITION", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#306230"
    }).setOrigin(0.5);

    this.input.keyboard.once("keydown-SPACE", () => {
      this.scene.start("GameScene");
    });
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#0F380F");

    this.score = 0;
    this.moveDelay = 150;
    this.moveTimer = 0;
    this.gameOver = false;

    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };

    this.snake = [
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 }
    ];

    this.food = null;

    // 標題
    this.add.text(400, 35, "RETRO SNAKE", {
      fontFamily: "monospace",
      fontSize: "25px",
      fontStyle: "bold",
      color: "#9BBC0F"
    }).setOrigin(0.5);

    this.scoreText = this.add.text(BOARD_X, 65, "SCORE: 0", {
      fontFamily: "monospace",
      fontSize: "16px",
      color: "#9BBC0F"
    });

    this.add.text(BOARD_X + COLS * CELL, 65, "EAT THE APPLE!", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#8BAC0F"
    }).setOrigin(1, 0);

    // 遊戲棋盤
    this.board = this.add.graphics();
    this.snakeGraphics = this.add.graphics();
    this.foodGraphics = this.add.graphics();

    this.board.fillStyle(0x0B2A0B, 1);
    this.board.fillRect(
      BOARD_X,
      BOARD_Y,
      COLS * CELL,
      ROWS * CELL
    );

    // 網格
    this.board.lineStyle(1, 0x306230, 0.45);

    for (let x = 0; x <= COLS; x++) {
      this.board.lineBetween(
        BOARD_X + x * CELL,
        BOARD_Y,
        BOARD_X + x * CELL,
        BOARD_Y + ROWS * CELL
      );
    }

    for (let y = 0; y <= ROWS; y++) {
      this.board.lineBetween(
        BOARD_X,
        BOARD_Y + y * CELL,
        BOARD_X + COLS * CELL,
        BOARD_Y + y * CELL
      );
    }

    // 外框
    this.board.lineStyle(3, 0x8BAC0F, 1);
    this.board.strokeRect(
      BOARD_X,
      BOARD_Y,
      COLS * CELL,
      ROWS * CELL
    );

    // 鍵盤控制
    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = this.input.keyboard.addKeys(
      "W,A,S,D"
    );

    this.spawnFood();
    this.drawSnake();
    this.drawFood();
    // 測試 PixiJS 粒子
burst(400, 300);

    this.add.text(400, 575, "ARROW KEYS / WASD TO MOVE", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#8BAC0F"
    }).setOrigin(0.5);
  }

  spawnFood() {
    let valid = false;

    while (!valid) {
      const x = Phaser.Math.Between(0, COLS - 1);
      const y = Phaser.Math.Between(0, ROWS - 1);

      valid = !this.snake.some(
        part => part.x === x && part.y === y
      );

      if (valid) {
        this.food = { x, y };
      }
    }
  }

  drawSnake() {
    this.snakeGraphics.clear();

    this.snake.forEach((part, index) => {
      this.snakeGraphics.fillStyle(
        index === 0 ? 0x9BBC0F : 0x70A000,
        1
      );

      this.snakeGraphics.fillRect(
        BOARD_X + part.x * CELL + 1,
        BOARD_Y + part.y * CELL + 1,
        CELL - 2,
        CELL - 2
      );
    });
  }

  drawFood() {
    this.foodGraphics.clear();

    this.foodGraphics.fillStyle(0xD95763, 1);

    this.foodGraphics.fillRect(
      BOARD_X + this.food.x * CELL + 2,
      BOARD_Y + this.food.y * CELL + 2,
      CELL - 4,
      CELL - 4
    );

    this.foodGraphics.fillStyle(0x8BAC0F, 1);

    this.foodGraphics.fillRect(
      BOARD_X + this.food.x * CELL + 8,
      BOARD_Y + this.food.y * CELL - 1,
      5,
      5
    );
  }

  update(time, delta) {
    if (this.gameOver) return;

    // 讀取方向鍵
    if (
      (this.cursors.left.isDown || this.keys.A.isDown) &&
      this.direction.x !== 1
    ) {
      this.nextDirection = { x: -1, y: 0 };
    } else if (
      (this.cursors.right.isDown || this.keys.D.isDown) &&
      this.direction.x !== -1
    ) {
      this.nextDirection = { x: 1, y: 0 };
    } else if (
      (this.cursors.up.isDown || this.keys.W.isDown) &&
      this.direction.y !== 1
    ) {
      this.nextDirection = { x: 0, y: -1 };
    } else if (
      (this.cursors.down.isDown || this.keys.S.isDown) &&
      this.direction.y !== -1
    ) {
      this.nextDirection = { x: 0, y: 1 };
    }

    this.moveTimer += delta;

    if (this.moveTimer >= this.moveDelay) {
      this.moveTimer = 0;
      this.moveSnake();
    }
  }

  moveSnake() {
    this.direction = { ...this.nextDirection };

    const head = this.snake[0];

    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };

    // 撞牆判定
    if (
      newHead.x < 0 ||
      newHead.x >= COLS ||
      newHead.y < 0 ||
      newHead.y >= ROWS
    ) {
      this.endGame();
      return;
    }

    const eating =
      newHead.x === this.food.x &&
      newHead.y === this.food.y;

    // 撞到自己判定
    const bodyToCheck = eating
      ? this.snake
      : this.snake.slice(0, -1);

    if (
      bodyToCheck.some(
        part => part.x === newHead.x && part.y === newHead.y
      )
    ) {
      this.endGame();
      return;
    }

    this.snake.unshift(newHead);

    if (eating) {
  // PixiJS 像素爆炸特效
  const effectX = BOARD_X + newHead.x * CELL + CELL / 2;
  const effectY = BOARD_Y + newHead.y * CELL + CELL / 2;

  burst(effectX, effectY);

  this.score += 10;
      this.scoreText.setText("SCORE: " + this.score);

      this.spawnFood();
      this.drawFood();

      // 分數越高，蛇移動越快
      this.moveDelay = Math.max(75, 150 - this.score / 5);
    } else {
      this.snake.pop();
    }

    this.drawSnake();
  }

  endGame() {
    this.gameOver = true;

    this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7);

    this.add.text(400, 245, "GAME OVER", {
      fontFamily: "monospace",
      fontSize: "38px",
      fontStyle: "bold",
      color: "#D95763"
    }).setOrigin(0.5);

    this.add.text(400, 310, "FINAL SCORE: " + this.score, {
      fontFamily: "monospace",
      fontSize: "20px",
      color: "#9BBC0F"
    }).setOrigin(0.5);

    const restart = this.add.text(400, 385, "[ PLAY AGAIN ]", {
      fontFamily: "monospace",
      fontSize: "20px",
      color: "#9BBC0F",
      backgroundColor: "#306230",
      padding: { x: 18, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    restart.on("pointerdown", () => {
      this.scene.restart();
    });

    restart.on("pointerover", () => {
      restart.setColor("#FFFFFF");
    });

    restart.on("pointerout", () => {
      restart.setColor("#9BBC0F");
    });

    this.input.keyboard.once("keydown-SPACE", () => {
      this.scene.restart();
    });
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game-container",
  backgroundColor: "#0F380F",
  pixelArt: true,
  antialias: false,
  scene: [MenuScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);
