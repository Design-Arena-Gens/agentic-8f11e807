'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import styles from './page.module.css'

const GRID_SIZE = 20
const CELL_SIZE = 25
const INITIAL_SPEED = 150

type Position = { x: number; y: number }
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

export default function SnakeGame() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }])
  const [food, setFood] = useState<Position>({ x: 15, y: 15 })
  const [direction, setDirection] = useState<Direction>('RIGHT')
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [speed, setSpeed] = useState(INITIAL_SPEED)
  const directionRef = useRef<Direction>('RIGHT')

  const generateFood = useCallback((snakeBody: Position[]) => {
    let newFood: Position
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
    } while (
      snakeBody.some((segment) => segment.x === newFood.x && segment.y === newFood.y)
    )
    return newFood
  }, [])

  const resetGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }]
    setSnake(initialSnake)
    setFood(generateFood(initialSnake))
    setDirection('RIGHT')
    directionRef.current = 'RIGHT'
    setGameOver(false)
    setScore(0)
    setIsPaused(false)
    setGameStarted(true)
    setSpeed(INITIAL_SPEED)
  }, [generateFood])

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !gameStarted) return

    setSnake((prevSnake) => {
      const head = prevSnake[0]
      const currentDirection = directionRef.current
      let newHead: Position

      switch (currentDirection) {
        case 'UP':
          newHead = { x: head.x, y: head.y - 1 }
          break
        case 'DOWN':
          newHead = { x: head.x, y: head.y + 1 }
          break
        case 'LEFT':
          newHead = { x: head.x - 1, y: head.y }
          break
        case 'RIGHT':
          newHead = { x: head.x + 1, y: head.y }
          break
      }

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true)
        return prevSnake
      }

      // Check self collision
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true)
        return prevSnake
      }

      const newSnake = [newHead, ...prevSnake]

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setFood(generateFood(newSnake))
        setScore((prev) => {
          const newScore = prev + 10
          // Increase speed every 50 points
          if (newScore % 50 === 0 && speed > 50) {
            setSpeed((prevSpeed) => Math.max(50, prevSpeed - 20))
          }
          return newScore
        })
        return newSnake
      }

      newSnake.pop()
      return newSnake
    })
  }, [gameOver, isPaused, gameStarted, food, generateFood, speed])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!gameStarted && e.key !== ' ') {
        resetGame()
        return
      }

      if (e.key === ' ') {
        e.preventDefault()
        if (!gameStarted) {
          resetGame()
        } else if (gameOver) {
          resetGame()
        } else {
          setIsPaused((prev) => !prev)
        }
        return
      }

      if (gameOver || isPaused) return

      const currentDirection = directionRef.current

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDirection !== 'DOWN') {
            setDirection('UP')
            directionRef.current = 'UP'
          }
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDirection !== 'UP') {
            setDirection('DOWN')
            directionRef.current = 'DOWN'
          }
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDirection !== 'RIGHT') {
            setDirection('LEFT')
            directionRef.current = 'LEFT'
          }
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDirection !== 'LEFT') {
            setDirection('RIGHT')
            directionRef.current = 'RIGHT'
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameOver, isPaused, gameStarted, resetGame])

  useEffect(() => {
    const gameLoop = setInterval(moveSnake, speed)
    return () => clearInterval(gameLoop)
  }, [moveSnake, speed])

  return (
    <div className={styles.container}>
      <div className={styles.gameWrapper}>
        <div className={styles.header}>
          <h1 className={styles.title}>Modern Snake</h1>
          <div className={styles.score}>Score: {score}</div>
        </div>

        <div
          className={styles.grid}
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
          }}
        >
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`${styles.snakeSegment} ${index === 0 ? styles.snakeHead : ''}`}
              style={{
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
              }}
            />
          ))}
          <div
            className={styles.food}
            style={{
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }}
          />
        </div>

        <div className={styles.controls}>
          {!gameStarted && (
            <div className={styles.message}>
              Press SPACE or any arrow key to start
            </div>
          )}
          {gameOver && (
            <div className={styles.message}>
              Game Over! Press SPACE to restart
            </div>
          )}
          {isPaused && !gameOver && (
            <div className={styles.message}>Paused - Press SPACE to continue</div>
          )}
          {gameStarted && !gameOver && !isPaused && (
            <div className={styles.instructions}>
              Use Arrow Keys or WASD • SPACE to pause
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
