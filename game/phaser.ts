import * as Phaser from "phaser";
import { Catalog, Outfit } from "./catalog";
import { Motion } from "./motion";
import { strip } from "./render";

export function mount(
  parent: HTMLElement,
  m: Motion,
  catalog: Catalog,
  look: () => Outfit,
  update: (dt: number) => void,
) {
  let disposed = false;
  class Companion extends Phaser.Scene {
    sprite!: Phaser.GameObjects.Image;
    last = "";
    outfit?: Outfit;
    index = -1;
    create() {
      this.sprite = this.add
        .image(0, 0, "__DEFAULT")
        .setOrigin(0)
        .setVisible(false);
    }
    update(_: number, ms: number) {
      update(Math.min(0.05, ms / 1000));
      const id = m.state + String(m.left);
      const outfit = look();
      if (this.last !== id || this.outfit !== outfit) {
        this.last = id;
        this.outfit = outfit;
        strip(catalog, outfit, m.state, m.left).then((canvas) => {
          if (disposed || this.last !== id || this.outfit !== outfit) return;
          this.sprite.setTexture("__DEFAULT");
          if (this.textures.exists("look")) this.textures.remove("look");
          this.textures.addSpriteSheet(
            "look",
            canvas as unknown as HTMLImageElement,
            { frameWidth: 128, frameHeight: 128 },
          );
          this.sprite.setTexture("look", m.frame).setVisible(true);
          this.index = m.frame;
          parent.dataset.loaded = "yes";
        });
      }
      if (this.index !== m.frame && this.sprite.visible) {
        this.sprite.setFrame(m.frame);
        this.index = m.frame;
      }
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 128,
    height: 128,
    parent,
    transparent: true,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    input: { mouse: false, touch: false, keyboard: false },
    fps: { target: 60, forceSetTimeOut: true },
    scene: Companion,
  });
  return () => {
    disposed = true;
    delete parent.dataset.loaded;
    game.destroy(true);
  };
}
