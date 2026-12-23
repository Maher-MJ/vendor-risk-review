import { useState } from "react";
import type { Picture, Scene } from "../lib/types";
import { Icon } from "./Icon";
import { Gate, Mail, Search, Timeline, Year } from "./scenes";

export function ProofScene({ picture: { title, text, alt, scene } }: { picture: Picture }) {
  const [paused, setPaused] = useState(false);
  return (
    <section className="picture" aria-labelledby="picture-title">
      <div className="picture-words">
        <h4 className="lead" id="picture-title">
          {title}
        </h4>
        <p>{text}</p>
      </div>
      <SceneBox key={title} scene={scene} alt={alt} paused={paused} onPause={() => setPaused(p => !p)} />
    </section>
  );
}

function SceneBox({
  scene,
  alt,
  paused,
  onPause,
}: {
  scene: Scene;
  alt: string;
  paused: boolean;
  onPause: () => void;
}) {
  // Opened while paused, a scene shows its last frame instead of its first.
  const [openedPaused] = useState(paused);
  return (
    <div className="scene-box" data-paused={paused ? (openedPaused ? "done" : "held") : undefined}>
      <div className={`scene ${scene.kind}`} role="img" aria-label={alt}>
        {draw(scene)}
      </div>
      <button
        type="button"
        className="scene-pause"
        onClick={onPause}
        aria-label={paused ? "Play the picture" : "Pause the picture"}
        title={paused ? "Play" : "Pause"}
      >
        <Icon name={paused ? "play" : "pause"} size={12} />
      </button>
    </div>
  );
}

function draw(scene: Scene) {
  switch (scene.kind) {
    case "timeline":
      return <Timeline {...scene} />;
    case "gate":
      return <Gate {...scene} />;
    case "mail":
      return <Mail {...scene} />;
    case "year":
      return <Year {...scene} />;
    case "search":
      return <Search {...scene} />;
  }
}
