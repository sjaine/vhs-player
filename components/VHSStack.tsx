import VHSTape from "./VHSTape";
import { tapes } from "@/lib/tapes";

export default function VHSStack() {
  return (
    <group position={[-3.5, 0, 0]}>
      {tapes.map((tape, i) => (
        <VHSTape
          key={tape.id}
          tape={tape}
          position={[0, i * -0.28, 0]}
        />
      ))}
    </group>
  );
}
