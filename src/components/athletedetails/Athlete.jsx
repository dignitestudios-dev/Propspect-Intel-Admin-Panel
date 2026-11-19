import { athletic, football, personal, other } from "../../assets/export";

const InfoBox = ({ title, score, icon, children, scoreColorClass = "text-signal-700" }) => (
  <div className="card p-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
        {icon}
        <span>{title}</span>
      </h3>
      {score && (
        <div className="flex items-center gap-2 rounded-lg border border-ink-900/10 bg-white/60 px-2.5 py-1">
          <span className="text-xs font-medium text-ink-500">PI score</span>
          <span className={`text-lg font-semibold ${scoreColorClass}`}>{score}</span>
        </div>
      )}
    </div>
    {children}
  </div>
);

const Tag = ({ children, tone = "signal" }) => (
  <span
    className={`inline-block break-words rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
      tone === "signal"
        ? "bg-signal-50 text-signal-700 ring-signal/25"
        : tone === "green"
          ? "bg-emerald-50 text-emerald-800 ring-emerald-600/25"
          : "bg-ink-100 text-ink-400 italic ring-ink-400/25"
    }`}
  >
    {children}
  </span>
);

const Athlete = ({ athlete }) => {
  return (
    <div className="space-y-3">
      <InfoBox title="Athletic background" icon={<img src={athletic} alt="" className="h-5 w-5" />}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink-700">Other sports</p>
              {athlete?.otherSports ? <Tag>{athlete.otherSports}</Tag> : <Tag tone="none">N/A</Tag>}
            </div>

            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink-700">Activities</p>
              {athlete?.activities ? <Tag tone="green">{athlete.activities}</Tag> : <Tag tone="none">N/A</Tag>}
            </div>
          </div>

          <div className="rounded-xl border border-ink-900/[0.12] bg-white/50 p-4">
            <p className="mb-1.5 text-[13px] font-medium text-ink-700">Coach evaluation</p>
            <p className="text-sm leading-relaxed text-ink-600">
              {athlete?.coachEvaluation || <span className="text-ink-400">No coach evaluation available.</span>}
            </p>
          </div>
        </div>
      </InfoBox>

      <InfoBox
        title="Football character"
        score={athlete?.footballPiScore}
        icon={<img src={football} alt="" className="h-5 w-5" />}
      >
        <p className="text-sm leading-relaxed text-ink-700">
          {athlete?.footballDescription || (
            <span className="italic text-ink-400">No football character information available.</span>
          )}
        </p>
      </InfoBox>

      <InfoBox
        title="Personal character"
        score={athlete?.personalPiScore}
        icon={<img src={personal} alt="" className="h-5 w-5" />}
        scoreColorClass="text-amber-600"
      >
        <p className="text-sm leading-relaxed text-ink-700">
          {athlete?.personalDescription || (
            <span className="italic text-ink-400">No personal character information available.</span>
          )}
        </p>
      </InfoBox>

      <InfoBox title="Other relevant information" icon={<img src={other} alt="" className="h-5 w-5" />}>
        <p className="text-sm leading-relaxed text-ink-700">
          {athlete?.otherInfo || "No other relevant information available"}
        </p>
      </InfoBox>
    </div>
  );
};

export default Athlete;
