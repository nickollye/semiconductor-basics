import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";

const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 半导体基础 03 · PN 结（横屏 1920x1080） */}
      <Composition
        id="Ep03PN"
        component={Main}
        durationInFrames={8814}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
