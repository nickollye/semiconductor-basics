import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";
import {C43Running, C43Cao, C34Running, C34Cao} from "./Covers";

const Root: React.FC = () => (
  <>
    <Composition id="Ep06CMOS" component={Main}
      durationInFrames={10449} fps={30} width={1920} height={1080}/>
    <Composition id="C43Running" component={C43Running}
      durationInFrames={1} fps={30} width={1600} height={1200}/>
    <Composition id="C43Cao" component={C43Cao}
      durationInFrames={1} fps={30} width={1600} height={1200}/>
    <Composition id="C34Running" component={C34Running}
      durationInFrames={1} fps={30} width={1200} height={1600}/>
    <Composition id="C34Cao" component={C34Cao}
      durationInFrames={1} fps={30} width={1200} height={1600}/>
  </>
);

registerRoot(Root);
