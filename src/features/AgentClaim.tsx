import { ConfidenceMeter, Icon, Marked } from "../components";
import { agentName, proposalFor } from "../data";
import type { Finding } from "../lib/types";

interface Props {
  finding: Finding;
  mark?: string;
}

function claimText({ status, severity }: Finding) {
  if (status === "Pass") return "This control passes.";
  if (status === "Gap") return `This is a ${severity.toLowerCase()} severity gap.`;
  return "I couldn't finish this one.";
}

export function AgentClaim({ finding, mark }: Props) {
  const proposal = proposalFor(finding.id);
  return (
    <section className="agent-claim card">
      <header className="card-head">
        <Icon name="agent" />
        <h3>The agent says</h3>
        <span className="muted">{agentName}</span>
      </header>
      <div className="claim">
        <p className="lead">{claimText(finding)}</p>
        {finding.reasoning ? (
          <p className="claim-why">
            {mark ? <Marked text={finding.reasoning} words={mark} /> : finding.reasoning}
          </p>
        ) : (
          <p className="claim-why muted">No reason given</p>
        )}
      </div>
      <dl>
        <div>
          <dt>Proposed fix</dt>
          <dd>{proposal ?? (finding.status === "Pass" ? "None needed" : "None given")}</dd>
        </div>
        <div>
          <dt>How sure it is</dt>
          <dd>
            <ConfidenceMeter value={finding.confidence} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
