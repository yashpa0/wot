import React, { useEffect, useRef, useState } from "react";
import { post } from "../api";

export default function GameBreakout({ go, token }) {
  const canvasRef = useRef();
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = 480;
    canvas.height = 600;

    const paddle = {
      w: 80,
      h: 12,
      x: canvas.width / 2 - 40,
      y: canvas.height - 30,
      speed: 7,
      dx: 0,
    };

    const ball = {
      x: canvas.width / 2,
      y: canvas.height - 50,
      r: 8,
      speed: 4,
      dx: 3,
      dy: -3,
    };

    const brick = { row: 5, col: 8, w: 50, h: 20, padding: 10, offsetX: 35, offsetY: 50 };
    let bricks = [];
    let running = true;
    let animation;

    function createBricks() {
      bricks = [];
      for (let r = 0; r < brick.row; r++) {
        bricks[r] = [];
        for (let c = 0; c < brick.col; c++) {
          const x = c * (brick.w + brick.padding) + brick.offsetX;
          const y = r * (brick.h + brick.padding) + brick.offsetY;
          bricks[r][c] = { x, y, visible: true };
        }
      }
    }

    function drawBricks() {
      bricks.forEach(row =>
        row.forEach(b => {
          ctx.beginPath();
          ctx.rect(b.x, b.y, brick.w, brick.h);
          ctx.fillStyle = b.visible ? "#22d3ee" : "transparent";
          ctx.fill();
          ctx.closePath();
        })
      );
    }

    function drawPaddle() {
      ctx.fillStyle = "#00bcd4";
      ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    }

    function drawBall() {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = "#facc15";
      ctx.fill();
      ctx.closePath();
    }

    function drawScore() {
      ctx.fillStyle = "#fff";
      ctx.font = "20px Poppins";
      ctx.fillText(`Score: ${score}`, 20, 30);
    }

    function movePaddle() {
      paddle.x += paddle.dx;
      if (paddle.x < 0) paddle.x = 0;
      if (paddle.x + paddle.w > canvas.width) paddle.x = canvas.width - paddle.w;
    }

    function moveBall() {
      ball.x += ball.dx;
      ball.y += ball.dy;

      if (ball.x + ball.r > canvas.width || ball.x - ball.r < 0) ball.dx *= -1;
      if (ball.y - ball.r < 0) ball.dy *= -1;

      // paddle collision
      if (
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.w &&
        ball.y + ball.r > paddle.y
      ) {
        ball.dy = -ball.speed;
      }

      // brick collision
      bricks.forEach(row =>
        row.forEach(b => {
          if (b.visible) {
            if (
              ball.x > b.x &&
              ball.x < b.x + brick.w &&
              ball.y > b.y &&
              ball.y < b.y + brick.h
            ) {
              ball.dy *= -1;
              b.visible = false;
              setScore(s => s + 1);
            }
          }
        })
      );

      // game over
      if (ball.y + ball.r > canvas.height) {
        running = false;
        setGameOver(true);
      }

      // win
      if (score === brick.row * brick.col) {
        running = false;
        setGameOver(true);
      }
    }

    function restartGame() {
      ball.x = canvas.width / 2;
      ball.y = canvas.height - 50;
      ball.dx = 3;
      ball.dy = -3;
      setScore(0);
      createBricks();
      setGameOver(false);
      running = true;
      requestAnimationFrame(loop);
    }

    function drawBackground() {
      const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grd.addColorStop(0, "#0f172a");
      grd.addColorStop(1, "#1e293b");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground();
      drawBricks();
      drawPaddle();
      drawBall();
      drawScore();
      movePaddle();
      moveBall();
      animation = requestAnimationFrame(loop);
    }

    function keyDown(e) {
      if (e.key === "ArrowRight") paddle.dx = paddle.speed;
      if (e.key === "ArrowLeft") paddle.dx = -paddle.speed;
      if (e.key === " " && gameOver) restartGame();
    }

    function keyUp(e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") paddle.dx = 0;
    }

    createBricks();
    document.addEventListener("keydown", keyDown);
    document.addEventListener("keyup", keyUp);
    loop();

    return () => {
      document.removeEventListener("keydown", keyDown);
      document.removeEventListener("keyup", keyUp);
      cancelAnimationFrame(animation);
    };
  }, [score, gameOver]);

  async function saveScore() {
    await post("/games/score", { game: "Breakout", score }, token);
    go("dashboard");
  }

  return (
    <div>
      <div className="header">
        <h2>Breakout</h2>
        <button onClick={() => go("dashboard")}>Back</button>
      </div>
      <canvas ref={canvasRef}></canvas>
      <div className="center">
        <div className="score">Score: {score}</div>
        {gameOver && (
          <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:12}}>
            <button onClick={saveScore}>Save Score</button>
            <button onClick={() => window.location.reload()}>Restart</button>
          </div>
        )}
      </div>
    </div>
  );
}
