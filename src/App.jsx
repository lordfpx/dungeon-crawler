import { useCallback, useEffect, useMemo, useState } from "react";

const GRID = [
  "##########",
  "#....~~..#",
  "#..##~~..#",
  "#..##....#",
  "#..##....#",
  "#........#",
  "#..####..#",
  "#..#..#..#",
  "#..#..#..#",
  "##########",
];

const TILE_TYPES = {
  "#": "wall",
  ".": "floor",
  "~": "outdoor",
};

const DIRECTIONS = ["N", "E", "S", "W"];
const DIRECTION_VECTORS = {
  N: { x: 0, y: -1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: 1 },
  W: { x: -1, y: 0 },
};

const DEPTH_SLICES = [0, 1, 2, 3, 4];

function getTile(x, y) {
  if (y < 0 || y >= GRID.length) return "#";
  if (x < 0 || x >= GRID[0].length) return "#";
  return GRID[y][x];
}

function App() {
  const [position, setPosition] = useState({ x: 2, y: 5 });
  const [directionIndex, setDirectionIndex] = useState(1);
  const [movement, setMovement] = useState({
    active: false,
    type: null,
    offset: 0,
  });

  const direction = DIRECTIONS[directionIndex];

  const currentTile = getTile(position.x, position.y);
  const currentTheme = TILE_TYPES[currentTile] === "outdoor" ? "outdoor" : "indoor";

  const handleMove = useCallback(
    (delta) => {
      if (movement.active) return;
      const vector = DIRECTION_VECTORS[direction];
      const nextX = position.x + vector.x * delta;
      const nextY = position.y + vector.y * delta;
      if (TILE_TYPES[getTile(nextX, nextY)] === "wall") {
        setMovement({ active: true, type: "bump", offset: delta * 0.15 });
        window.setTimeout(() => {
          setMovement({ active: false, type: null, offset: 0 });
        }, 220);
        return;
      }
      setMovement({ active: true, type: delta > 0 ? "forward" : "back", offset: delta });
      window.setTimeout(() => {
        setPosition({ x: nextX, y: nextY });
        setMovement({ active: false, type: null, offset: 0 });
      }, 320);
    },
    [direction, movement.active, position.x, position.y],
  );

  const handleRotate = useCallback(
    (delta) => {
      if (movement.active) return;
      setDirectionIndex((prev) => (prev + delta + DIRECTIONS.length) % DIRECTIONS.length);
    },
    [movement.active],
  );

  useEffect(() => {
    const handleKey = (event) => {
      if (event.repeat) return;
      switch (event.key) {
        case "ArrowUp":
        case "w":
        case "W":
          handleMove(1);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          handleMove(-1);
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          handleRotate(-1);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          handleRotate(1);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleMove, handleRotate]);

  const mapRows = useMemo(() => GRID.map((row) => row.split("")), []);

  const depthOffset = movement.active ? movement.offset : 0;

  return (
    <div className={`app theme-${currentTheme}`}>
      <header className="hud">
        <div>
          <h1>Dungeon Crawler Prototype</h1>
          <p>
            Déplacement fluide case par case, rendu en zoom de sprites sans canvas ni WebGL.
          </p>
        </div>
        <div className="controls">
          <span>⬆️ / W: Avancer</span>
          <span>⬇️ / S: Reculer</span>
          <span>⬅️ / A: Tourner gauche</span>
          <span>➡️ / D: Tourner droite</span>
        </div>
      </header>

      <main className="layout">
        <section className="viewport">
          <div className={`viewframe ${movement.active ? "moving" : ""}`}>
            <div className="sky" />
            <div className="floor" />
            <div className="depth-stack">
              {DEPTH_SLICES.map((depth) => {
                const adjustedDepth = depth + depthOffset;
                const scale = 1 + (4 - adjustedDepth) * 0.18;
                const opacity = Math.max(0.1, 1 - adjustedDepth * 0.18);
                const translateY = adjustedDepth * 22;
                return (
                  <div
                    key={depth}
                    className={`slice slice-${depth}`}
                    style={{
                      transform: `translate(-50%, ${translateY}px) scale(${scale})`,
                      opacity,
                    }}
                  >
                    <div className="slice-inner" />
                    <div className="slice-shadow" />
                  </div>
                );
              })}
            </div>
            <div className="reticle">
              <div className="reticle-dot" />
            </div>
          </div>
          <div className="status">
            <div>
              Position: ({position.x}, {position.y}) — Direction: {direction}
            </div>
            <div>
              Zone: {currentTheme === "outdoor" ? "Extérieur" : "Intérieur"}
            </div>
          </div>
        </section>

        <section className="map">
          <h2>Carte</h2>
          <div className="grid">
            {mapRows.map((row, y) => (
              <div className="grid-row" key={`row-${y}`}>
                {row.map((cell, x) => {
                  const isPlayer = x === position.x && y === position.y;
                  const tileClass = TILE_TYPES[cell] ?? "void";
                  return (
                    <div
                      key={`cell-${x}-${y}`}
                      className={`cell ${tileClass} ${isPlayer ? "player" : ""}`}
                    >
                      {isPlayer ? direction : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
