import {Composition, registerRoot} from "remotion";
import {Ep011} from "./Ep011";

const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 半导体基础 01 · 1.1 三种固体 —— 抖音竖版 1080x1920 */}
      <Composition
        id="Ep011"
        component={Ep011}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
