/* issuer tile for a credential: a coloured monogram, not the issuer's real logo */
const MAP: Record<string, [string, number]> = {
  ahpra: ["MB", 200], degree: ["U", 350], fellowship: ["FC", 40], indemnity: ["MI", 215], cv: ["CV", 172], referees: ["RF", 172], id: ["ID", 160], workrights: ["HA", 210], photo: ["PH", 172],
  police: ["NP", 225], wwcc: ["WC", 28], hepb: ["HB", 150], mmr: ["MR", 150], varicella: ["VZ", 150], pertussis: ["DT", 150], flu: ["FL", 150], tb: ["TB", 150], als: ["LS", 0], hand: ["HH", 180],
  fire: ["FS", 15], child: ["CP", 28], cultural: ["CS", 30], scope: ["SP", 260], cpd: ["CPD", 260], medicare: ["MC", 205], declaration: ["DC", 260], tax: ["TX", 120],
};

export function IssuerTile({ typeId, size = 48 }: { typeId: string; size?: number }) {
  const [t, hue] = MAP[typeId] ?? ["S", 172];
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35)]"
      style={{ width: size, height: size, fontSize: size * 0.27, background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 20) % 360} 65% 32%))` }}
    >
      {t}
    </span>
  );
}
