import { useState } from "react";
import zania from "../assets/zania.png";

/** The logo file as a mask, in three parts so the dashes can animate. */
export function ZaniaLogo() {
  const [play, setPlay] = useState<"intro" | "sweep" | undefined>("intro");
  return (
    <span
      className="zania"
      role="img"
      aria-label="Zania"
      data-play={play}
      onMouseEnter={() => setPlay("sweep")}
      onAnimationEnd={e => {
        if (e.animationName === "word-in" || e.animationName === "sweep-left") setPlay(undefined);
      }}
    >
      {["top", "bottom", "word"].map(part => (
        <i key={part} data-part={part} style={{ maskImage: `url(${zania})` }} />
      ))}
    </span>
  );
}
