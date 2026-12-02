// The part of a posting that says what the job is day to day: its duties, as the posting lists them. Pure: the same text
// gives the same lines every time, and nothing is reworded.
import { sectionKind } from "./qualificationMarks";

export interface CoreWork {
  /** The posting's own heading for the part ("Responsibilities", "What you'll do"). */
  heading: string;
  /** Its lines as written, each less its bullet. */
  items: string[];
}

/** A heading that says the lines under it are the work itself. */
const DUTIES = /responsibilit|duties|what you(?:'|’)ll (?:do|be doing|own|work on)|what you will (?:do|be doing)|in this role|day[- ]to[- ]day|your (?:role|impact)/i;
/** How another part of a posting usually starts: the line that ends the duties when it has no colon of its own. */
const OTHER_PART = /^(?:about|the role|role|what you|what we|who you are|who we are|you have|you are|you might|you may|required|requirements|minimum|basic|qualifications|preferred|nice to have|bonus|skills|experience|education|benefits|perks|compensation|pay|salary|location|why |our |how we|equal opportunity)/i;
const HEADING_LENGTH = 60;
const BULLET = /^[-•*·▪]\s*/;

/** A line that starts another part: one that only names it (short, no bullet, closed by a colon or starting the way a
 * part does), or one that names it before a colon and goes on ("Benefits: lunch."). */
function namesPart(raw: string): boolean {
  if (BULLET.test(raw)) return false;
  const named = raw.match(/^([^:]{1,60}):/)?.[1];
  if (named !== undefined) return raw.endsWith(":") || DUTIES.test(named) || OTHER_PART.test(named);
  if (raw.length > HEADING_LENGTH || /[.!?;,]$/.test(raw)) return false;
  return DUTIES.test(raw) || OTHER_PART.test(raw);
}

/** A duties heading: on a line of its own ("Responsibilities", "What you'll do:"), or before the first of its lines
 * ("Responsibilities: Run the office; own the budget"). A heading of a qualification part ("What you'll bring") is none. */
function dutiesStart(raw: string): { heading: string; rest: string } | null {
  const inline = raw.match(/^([^:]{1,60}):\s*(.*)$/);
  const heading = inline ? inline[1].trim() : raw;
  if (!inline && !namesPart(raw)) return null;
  if (!DUTIES.test(heading) || sectionKind(heading) !== null) return null;
  return { heading, rest: inline ? inline[2].trim() : "" };
}

/** The posting's duties: the lines under its first duties heading, up to the next part. Null for a posting with no such
 * heading, or with nothing under it. */
export function coreWork(text: string): CoreWork | null {
  const lines = text.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  for (let at = 0; at < lines.length; at++) {
    const start = dutiesStart(lines[at].replace(BULLET, ""));
    if (!start) continue;
    const items: string[] = [];
    if (start.rest) {
      // A heading's own line that is a run of duties split by semicolons is that many lines.
      const run = start.rest.split(";").map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
      items.push(...(run.length >= 3 ? run : [start.rest]));
    }
    for (let next = at + 1; next < lines.length && !namesPart(lines[next]); next++) items.push(lines[next].replace(BULLET, ""));
    if (items.length) return { heading: start.heading, items };
  }
  return null;
}
