"use client";

import { Button } from "@/components/ui/button";
import { setSoundOn, useSound } from "@/lib/sound-store";

export function SoundToggle() {
  const on = useSound();
  return (
    <Button variant="toggle" aria-pressed={on} onClick={() => setSoundOn(!on)} className="sound-pill mx-1.5">
      Sound {on ? "On" : "Off"}
      {/* §9.8: three mini meters that follow --pulse while sound is on. */}
      {on && (
        <span aria-hidden="true" className="sound-meters">
          <i />
          <i />
          <i />
        </span>
      )}
    </Button>
  );
}
