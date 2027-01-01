import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";

const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 半导体基础 02 · 能带与载流子（横屏 1920x1080） */}
      <Composition
        id="Ep02Band"
        component={Main}
        durationInFrames={8709}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
