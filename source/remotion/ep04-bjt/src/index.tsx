import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";

const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 半导体基础 04 · BJT（横屏 1920x1080） */}
      <Composition
        id="Ep04BJT"
        component={Main}
        durationInFrames={11325}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
