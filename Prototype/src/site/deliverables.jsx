import { Link } from 'react-router-dom';
import { GROUP } from './data.js';
import { DocButtons } from './docs.jsx';

// Case-study stages for the Cold Storage Management System. Content is taken from the project report.

function Table({ head, rows, caption }) {
  return (
    <div className="table-wrap">
      <table className="doc-table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Shots({ alt }) {
  return (
    <div className="alt-shots">
      <figure className="framed-shot">
        <img src={`./alternatives/${alt}_desktop.png`} alt={`${alt.replace(/_/g, ' ')}: desktop screen`} loading="lazy" />
      </figure>
      <figure className="framed-shot phone">
        <img src={`./alternatives/${alt}_mobile.png`} alt={`${alt.replace(/_/g, ' ')}: mobile screen`} loading="lazy" />
      </figure>
    </div>
  );
}

/* ------------------------------------------------------------ 1. Research */
function Research() {
  return (
    <>
      <h2>Background</h2>
      <p>
        Perishable produce must be handled carefully between harvest and sale. When produce owners cannot reach suitable
        storage at the right time, produce deteriorates, loses value or must be sold quickly at a low price. Published
        reviews of Kenyan horticulture place most post-harvest loss estimates for fruits and vegetables between roughly 20%
        and 35%.
      </p>
      <p>
        Shared cold-storage facilities let farmers and traders rent storage instead of owning refrigeration equipment. A
        shared facility, however, must coordinate much more than physical storage: enquiries, intake, inspection,
        capacity, crate allocation, charges, payments and release of produce. This coordination problem is the focus of
        our design, set among mango farmers and traders in Makueni County.
      </p>

      <h2>Scenario</h2>
      <p>
        Mwikali grows mangoes on three acres in Makueni. In peak season she cannot sell everything before it ripens, so she
        wants to store 300 kg in a shared cold room until prices improve. Today she has to phone or travel to the facility
        to find out whether there is space, what it will cost and whether her mangoes will be accepted, and once they are
        stored she has to call again to check on them.
      </p>

      <h2>Research methods</h2>
      <Table
        head={['Method', 'What we did', 'What it gave us']}
        rows={[
          ['Desk research', 'Reviewed studies on post-harvest loss in Kenyan horticulture, including the mango value chain in Makueni', 'Scale of the problem; who is affected; seasonal pressures'],
          ['Review of existing systems', 'Examined two cold-storage providers: ColdHubs (Nigeria) and SokoFresh (Kenya)', 'How shared storage is sold, priced, accessed and operated'],
          ['Process analysis', 'Modelled the manual process a facility runs, from enquiry to collection', 'Handovers, decision points and where information is lost'],
          ['Scenarios and personas', 'Built role-based personas and usage scenarios', 'Shared reference users for design decisions'],
          ['Analytical task analysis', 'Applied HTA and CTA to customer and staff tasks', 'Task structure and the support the interface must give'],
        ]}
      />

      <h2>Existing systems</h2>
      <Table
        head={['Criterion', 'ColdHubs (Nigeria)', 'SokoFresh (Kenya)', 'Manual facility process']}
        rows={[
          ['Availability visibility', 'Partial', 'Partial', 'Poor: only by phone or visit'],
          ['Cost transparency', 'Good: flat fee per crate per day', 'Good: rate per kg per day', 'Partial: quoted verbally'],
          ['Status tracking for customers', 'Poor: customers must ask staff', 'Partial: no customer view', 'Poor: customers must ask staff'],
          ['Record consistency and capacity control', 'Partial', 'Good: digital records', 'Poor: duplicated registers'],
          ['Exception handling', 'Partial', 'Partial', 'Poor: informal and inconsistent'],
        ]}
      />

      <h2>Users and stakeholders</h2>
      <ul className="doc-list">
        <li><strong>Farmers and produce traders</strong> (primary) seek and pay for the storage service.</li>
        <li><strong>Quality assessors and cold-room attendants</strong> decide whether produce is accepted, and allocate, store and release it.</li>
        <li><strong>Facility managers</strong> oversee capacity, bookings and exceptions; <strong>system administrators</strong> maintain accounts.</li>
        <li><strong>Stakeholders:</strong> farmer cooperatives, produce buyers, the facility owner, county agricultural officers, payment providers and the Office of the Data Protection Commissioner.</li>
      </ul>

      <h2>Context of use</h2>
      <Table
        head={['Dimension', 'What we found', 'Design consequence']}
        rows={[
          ['Devices', 'Low-cost Android phones, often shared; one desktop or tablet at the facility', 'Mobile-first customer views; staff views on one shared device'],
          ['Connectivity', 'Mobile data is intermittent or costly in rural areas', 'Lightweight pages; saved drafts; saved / pending / failed states'],
          ['User capability', 'Literacy and digital confidence vary; many prefer Kiswahili', 'Plain language; English / Kiswahili; assisted service'],
          ['Time pressure', 'Intake and collection peak in harvest season', 'Fast lookups by reference; few steps for repeat tasks'],
          ['Physical environment', 'Staff work with hands occupied, in busy, cold conditions', 'Short staff screens; large touch targets; few typed inputs'],
        ]}
      />

      <h2>Problems and barriers</h2>
      <ol className="doc-list">
        <li>Capacity and storage periods are not visible before travelling to the facility.</li>
        <li>Submission requirements and acceptance criteria are unclear.</li>
        <li>Booking and crate-allocation records are kept manually or in separate files.</li>
        <li>Charges are hard to estimate before committing to storage.</li>
        <li>Customers cannot see the status of stored produce or collection details.</li>
        <li>Rejection, late collection and booking changes are handled informally.</li>
        <li>Low digital confidence, shared devices and weak connectivity.</li>
        <li>Access to customer and payment information is not controlled.</li>
      </ol>

      <h2>Opportunities for improvement</h2>
      <ul className="doc-list">
        <li>Show service information, submission requirements and live availability before the user travels.</li>
        <li>Make the service journey visible through clear stages, status labels and next-step instructions.</li>
        <li>Show crate quantity, duration and an itemised charge before a booking is confirmed.</li>
        <li>Give authorised staff a single shared record instead of separate registers.</li>
        <li>Support assisted service at the facility for users who cannot complete every step themselves.</li>
        <li>Design for intermittent connectivity and low-cost phones, with SMS reminders as a backup.</li>
      </ul>

      <h2>Problem statement</h2>
      <blockquote className="doc-quote">{GROUP.statement}</blockquote>

      <h2>Criteria for success</h2>
      <p>We judge the design by what users can do, not by the number of features:</p>
      <ul className="doc-list">
        <li>Users complete the booking and collection tasks successfully.</li>
        <li>Errors are few, and users recover from them without losing their work.</li>
        <li>Key tasks take a reasonable time and number of steps.</li>
        <li>Users can explain their booking status and charges.</li>
        <li>No critical accessibility barrier remains in the core flow.</li>
      </ul>
      <p>
        The most promising criteria, because they are measurable and tied to the core problem, are <strong>task
        completion</strong>, <strong>status comprehension</strong> and <strong>charge comprehension</strong>. They are
        carried into the evaluation plan (Part 4) and the evaluation (Part 5).
      </p>
    </>
  );
}

/* ------------------------------------------------------------ 2. Requirements */
function Requirements() {
  return (
    <>
      <h2>User analysis</h2>
      <p>We developed three personas from our research to represent the main user roles in design decisions.</p>
      <Table
        head={['Persona', 'Profile', 'Goals', 'Frustrations']}
        rows={[
          ['Mwikali, mango farmer and trader', '42, Makueni; shares a low-cost Android phone; limited data; prefers Kiswahili', 'Know there is space before transporting produce; understand the cost', 'Wasted trips, unclear rejection reasons, surprise charges'],
          ['Otieno, quality assessor', '29; many intakes a day in harvest season', 'Record findings quickly and give a clear, defensible decision', 'Incomplete intake details; disputes over rejections'],
          ['Wanjiru, cold-room attendant', '35; shared tablet, often wearing gloves', 'Match produce to the right booking and release it to the right person', 'Paper registers and double allocations'],
        ]}
      />

      <h2>Task analysis</h2>
      <p>A hierarchical task analysis of the customer's goal, "obtain cold-storage service for produce":</p>
      <ol className="hta">
        <li><strong>1</strong> Find service information and requirements</li>
        <li><strong>2</strong> Check availability and cost</li>
        <li><strong>3</strong> Register or sign in (phone number and one-time code)</li>
        <li><strong>4</strong> Submit produce details</li>
        <li><strong>5</strong> Present produce for inspection, then review the outcome</li>
        <li><strong>6</strong> Confirm the storage booking
          <ol>
            <li><strong>6.1</strong> Choose crates and storage period</li>
            <li><strong>6.2</strong> Review the itemised estimate</li>
            <li><strong>6.3</strong> Confirm or cancel</li>
          </ol>
        </li>
        <li><strong>7</strong> Pay, monitor stored produce and collect it</li>
      </ol>
      <p className="muted">
        Plan 0: do 1–2 at any time without an account. Do 3 before the first request. If the produce is accepted, do 6 and
        7 in order; if it is rejected or referred, follow the stated reason and next step.
      </p>

      <h2>Key decisions (cognitive task analysis)</h2>
      <Table
        head={['Decision', 'Cognitive demand', 'Interface support']}
        rows={[
          ['Is the produce eligible?', 'Judgement against criteria; risk of inconsistency', 'Checklist and criteria on screen; notes and referral'],
          ['Is there enough capacity?', 'Combining bookings and physical space', 'Live capacity; allocation blocked beyond capacity'],
          ['How many crates, for how long?', 'Estimating and trading off cost against duration', 'Crate calculator from kg; duration selector; estimate first'],
          ['What charge applies?', 'Calculation; changing totals confuse', 'Itemised estimate; changes highlighted before confirming'],
          ['Is this the right produce to release?', 'Matching records; risk of wrong release', 'Unique reference match and a release summary'],
        ]}
      />

      <h2>Domain analysis</h2>
      <Table
        head={['Concept', 'Rule']}
        rows={[
          ['Intake', 'Every intake has a unique reference that follows it through inspection, allocation, storage and collection'],
          ['Inspection', 'Belongs to one intake and records the assessor and the decision; only accepted produce is stored'],
          ['Booking', 'May not reserve more capacity than is available for its period'],
          ['Charge', 'Crate quantity multiplied by storage days, on a visible pricing basis'],
          ['Payment', 'Payment status and booking status are separate'],
          ['Collection', 'Recorded against the correct booking; every consequential change is traceable to a user'],
        ]}
      />

      <h2>Technology review</h2>
      <Table
        head={['Option', 'Decision']}
        rows={[
          ['Responsive web application', 'Selected as the main platform, mobile-first for customers'],
          ['Native Android app', 'Not selected: separate build, install and update burden'],
          ['SMS / USSD', 'Backup only: reminders and a copy of the booking reference'],
          ['Staff desktop / tablet view', 'Selected as a role-specific staff workspace'],
          ['Paper fallback', 'Kept as a controlled fallback with a reconciliation step'],
        ]}
      />

      <h2>System requirements</h2>
      <p>
        We defined 25 testable requirements, classified as functional, usability, accessibility, data, ethical/privacy or
        contextual, and prioritised as <em>Must</em>, <em>Should</em> or <em>Could</em> have. They include four
        accessibility requirements (R14–R17) and two ethical and privacy requirements (R20–R21). A selection:
      </p>
      <Table
        head={['ID', 'Requirement', 'Type', 'Priority']}
        rows={[
          ['R01', 'Submit produce type, quantity, expected arrival and contact details', 'Functional', 'Must'],
          ['R02', 'Show submission requirements and inspection criteria before submitting', 'Functional', 'Must'],
          ['R03', 'Show storage availability for a selected period', 'Functional', 'Must'],
          ['R04', 'Staff record inspection results with an explicit Accepted, Rejected or Refer outcome', 'Functional', 'Must'],
          ['R06', 'Calculate and show an estimated charge before booking confirmation', 'Functional', 'Must'],
          ['R07', 'Issue a booking confirmation with a unique reference', 'Functional', 'Must'],
          ['R08', 'Customers can view the status of their bookings and stored produce', 'Functional', 'Must'],
          ['R11', 'Show the current stage of the service journey and the next action', 'Usability', 'Must'],
          ['R13', 'Review and correct details before submission or confirmation', 'Usability', 'Must'],
          ['R15', 'Status and errors never rely on colour alone', 'Accessibility', 'Must'],
          ['R17', 'Core tasks work on a small phone without sideways scrolling', 'Accessibility', 'Must'],
          ['R18', 'Each intake and booking has a unique reference linking all records', 'Data', 'Must'],
          ['R14', 'Every form control has a visible text label; placeholders are never the only label', 'Accessibility', 'Must'],
          ['R16', 'Keyboard navigation and visible focus for every control', 'Accessibility', 'Should'],
          ['R20', 'Customers see only their own records', 'Ethical / privacy', 'Must'],
          ['R21', 'Explain why personal information is needed; never ask for more than necessary', 'Ethical / privacy', 'Must'],
          ['R22', 'Core pages are lightweight on low-cost phones and slow connections', 'Contextual', 'Must'],
          ['R23', 'A clear assisted-service or support route', 'Contextual', 'Should'],
          ['R24', 'Show when a change is saved, pending or unsuccessful', 'Contextual', 'Must'],
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------ 3. Alternatives */
function Alternatives() {
  return (
    <>
      <p>
        We designed three different ways to organise the same service, then compared them against design principles
        before building anything. Each design is shown for desktop and mobile.
      </p>

      <h2>Alternative 1: Dashboard-first</h2>
      <Shots alt="Alt1_Dashboard_first" />
      <p>
        <strong>Flow:</strong> sign in → review the dashboard → choose availability, a new submission, a booking, stored
        produce or payment → complete the task → return to the dashboard.
      </p>
      <Table
        head={['Strengths', 'Weaknesses']}
        rows={[[
          'An overview of related activities in one place; experienced users reach frequent functions quickly; supports capacity monitoring for staff.',
          'Many cards and figures can overwhelm first-time users; assumes users already understand the service stages; important tasks can be hidden.',
        ]]}
      />
      <p>
        <strong>Accessibility and inclusion:</strong> a simple hierarchy, plain labels, responsive cards and text-based
        status; a simplified customer dashboard without dense charts on small screens.
      </p>

      <h2>Alternative 2: Guided workflow (selected)</h2>
      <Shots alt="Alt2_Guided_workflow" />
      <p>
        <strong>Flow:</strong> start a storage request → view requirements → enter produce details → inspection and
        decision → choose storage → review the itemised estimate → confirm → reference on screen → track under My bookings.
      </p>
      <Table
        head={['Strengths', 'Weaknesses']}
        rows={[[
          'Makes the service process explicit; breaks a complex activity into small steps; validates each step; supports first-time users.',
          'Can feel slow to experienced users; a rigid sequence may not fit walk-in intake; exceptions must be handled well.',
        ]]}
      />
      <p>
        <strong>Accessibility and inclusion:</strong> a visible step indicator, short screens, clear labels, save and
        resume, plain-language instructions and a support option on every step; steps that do not apply are skipped.
      </p>

      <h2>Alternative 3: Service-first</h2>
      <Shots alt="Alt3_Service_first" />
      <p>
        <strong>Flow:</strong> open the service menu → choose a task (Submit produce, Check availability, Book storage,
        Collect produce) → complete it → return to the menu.
      </p>
      <Table
        head={['Strengths', 'Weaknesses']}
        rows={[[
          'Direct access to common tasks; users start at the point they need; visually simple.',
          'Related stages feel disconnected; users may start a later task without an earlier step; needs extra status and guidance.',
        ]]}
      />
      <p>
        <strong>Accessibility and inclusion:</strong> large labelled action tiles, consistent navigation, and explicit
        prerequisites and next-step guidance after each action.
      </p>

      <h2>Evaluation against design principles</h2>
      <Table
        head={['Criterion', 'Dashboard-first', 'Guided workflow', 'Service-first']}
        rows={[
          ['Visibility of status', 'Strong overview; progress can be buried', 'Strong: step indicator and stages', 'Moderate'],
          ['Learnability', 'Moderate', 'Strong: the sequence explains the process', 'Strong for single tasks only'],
          ['Efficiency for experienced users', 'Strong', 'Moderate', 'Strong'],
          ['Error prevention', 'Moderate', 'Strong: checks at every step', 'Moderate'],
          ['Feedback', 'Strong if notifications are meaningful', 'Strong: feedback at each stage', 'Weak across tasks'],
          ['Accessibility', 'Can become visually dense', 'Good: short steps, clear focus', 'Good: large actions'],
          ['Low-connectivity suitability', 'Heavy if many widgets load', 'Light if steps are small and resumable', 'Light'],
          ['Fit for the full journey', 'Good for oversight', 'Best for linked stages', 'Weak on dependencies'],
        ]}
      />
      <p>
        We chose Alternative 2, the guided workflow. Submission, inspection, allocation, charges, confirmation and
        collection all depend on earlier stages, and a guided model makes those dependencies visible to first-time users
        such as Mwikali. To address its weaknesses we added a compact dashboard for returning customers (from Alternative
        1) and direct shortcuts such as Check availability and My stored produce (from Alternative 3).
      </p>
    </>
  );
}

/* ------------------------------------------------------------ 4. Prototype */
function Prototype() {
  return (
    <>
      <h2>Interactive prototype</h2>
      <p>
        The prototype is an interactive React web app covering the full journey for customers and facility staff.{' '}
        <Link to="/app">Open the Cold Storage system</Link>. It opens on a sign-in page with test accounts; use{' '}
        <strong>Prototype controls</strong> in the menu to simulate a lost connection or another customer taking space.
      </p>
      <Table
        head={['Account', 'Sign in with', 'Password']}
        rows={[
          ['Farmer or trader (returning)', <code key="p">0712 345 678</code>, <code key="n">farmer123</code>],
          ['Facility staff', <code key="s">STAFF-01</code>, <code key="w">staff123</code>],
          ['New customer', 'Create an account', <span key="c">SMS code <code>4821</code></span>],
        ]}
      />

      <h2>Screens</h2>
      <Table
        head={['Screen', 'Purpose']}
        rows={[
          ['S1 Welcome / Home', 'Service summary, English / Kiswahili switch and shortcuts'],
          ['S2 Requirements and availability', 'Accepted produce, preparation rules and crates free per day'],
          ['S3 Sign in / create account', 'Separate, short Sign in (phone number or staff ID, and password) and Create account (name, phone, password, consent, SMS code) pages; Forgot password recovery'],
          ['S4 Produce submission', 'Step indicator, produce type, quantity in kg with a crate estimate, arrival date'],
          ['S5 Inspection status', 'Accepted / Rejected / Refer with the assessor\'s reason and next step'],
          ['S6 Storage and charges', 'Crates, dates and an itemised estimate (crates × days × rate)'],
          ['S7 Booking confirmation', 'Unique reference, details, payment status and what happens next'],
          ['S8 Stored produce / collection', 'Status, days stored, running charge and Request collection'],
          ['S9 My bookings', 'Every booking with its status, amount owed and alerts'],
          ['T1 Staff intake and inspection', 'Search by reference or phone; checklist; decision with reason'],
          ['T2 Staff allocation and release', 'Live capacity; allocation blocked beyond capacity; reference match before release'],
        ]}
      />

      <h2>Prototype checklist</h2>
      <Table
        head={['Checklist item', 'Where it appears in the prototype']}
        rows={[
          ['Entry point', 'Sign in page (or Create an account); visitors can also check free crates without an account'],
          ['Main task flow', 'New request: Requirements → Produce details → Inspection → Storage & charges → Confirm'],
          ['Key controls', 'Produce chips, quantity in kg, date picker with free crates, crate and day steppers, Confirm booking'],
          ['Navigation', 'Sidebar on computers, bottom tab bar on phones, step indicator, Back on every step'],
          ['Feedback', 'Crate estimate as you type, saved / pending / failed states, status labels, on-screen messages'],
          ['Error message', '"Only 10 crates are free for these dates. Your booking has not been made."; "Not sent – check your connection"'],
          ['Recovery option', 'Book fewer crates, choose later dates or call the facility; Retry; Forgot password'],
          ['Confirmation', 'Booking reference CS-0428 on screen, with an SMS copy as a backup'],
          ['Accessibility feature', 'English / Kiswahili, larger text, high contrast, labels on every field, status never shown by colour alone'],
          ['Human support or escalation', 'Call the facility on every screen; staff can complete a request with the customer'],
        ]}
      />

      <h2>Main success path</h2>
      <p>
        Mwikali checks availability, starts a storage request and registers with her phone number. She selects Mangoes,
        enters 300 kg (the system estimates 15 crates of 20 kg) and sends the request. Otieno records the inspection as
        Accepted; she chooses 15 crates for 7 days, reviews the itemised estimate and confirms. The screen shows her
        booking reference, which also appears under My bookings.
      </p>

      <h2>Error and recovery path</h2>
      <p>
        While Mwikali is reviewing, another booking takes the remaining space. The system does not book silently: it shows
        "Only 10 crates are free for these dates. Your booking has not been made." Her details are kept, and she can book 10
        crates, choose later dates or call the facility. If the network fails at confirmation, the screen shows "Not sent –
        check your connection and try again" with a Retry button, never a false success message.
      </p>

      <h2>Evaluation plan</h2>
      <h3>What we want to learn</h3>
      <ul className="doc-list">
        <li>Whether customers understand the service stages and can identify the next action.</li>
        <li>Whether users can submit produce details accurately and review them before confirming.</li>
        <li>Whether users understand inspection outcomes, availability and estimated charges.</li>
        <li>Whether staff can find an intake and record an inspection or allocation without confusion.</li>
        <li>Which accessibility, language, device and connectivity barriers remain.</li>
      </ul>
      <h3>Methods and participants</h3>
      <Table
        head={['Method', 'Participants', 'Output']}
        rows={[
          ['Heuristic evaluation (Nielsen)', 'All group members, independently', 'Prioritised usability issues with severity ratings'],
          ['Cognitive walkthrough', 'Group members acting as each persona', 'Learning and navigation problems for first-time users'],
          ['Accessibility audit (WCAG 2.1 AA)', 'Two group members', 'Accessibility issues and corrections'],
          ['Peer usability testing', 'Classmates acting as farmers or staff', 'Task success, errors, time on task'],
        ]}
      />
      <h3>Tasks</h3>
      <Table
        head={['Task', 'Description']}
        rows={[
          ['T1', 'As a trader with 300 kg of mangoes, find the requirements and create a storage request'],
          ['T2', 'Check the inspection result and say what to do next'],
          ['T3', 'Choose a storage period and quantity, review the charge and confirm'],
          ['T4', 'Find the status and collection details for stored produce'],
          ['T5', 'As staff, find an intake, record an inspection result and allocate crates'],
          ['T6', 'Try to book more crates than are available, then recover'],
        ]}
      />
      <h3>Success criteria</h3>
      <ul className="doc-list">
        <li>At least 80% of participants complete the main customer task without help</li>
        <li>No booking attached to the wrong customer or intake</li>
        <li>At least 80% of participants correctly explain the current status</li>
        <li>Participants identify the estimated total and explain how it is calculated</li>
        <li>Participants recover from unavailable capacity without re-entering their details</li>
        <li>No severity 3 or 4 issue remains in the core flow</li>
      </ul>
      <h3>How findings will improve the design</h3>
      <p>
        We rank findings by severity and frequency. Issues that stop task completion, expose private information or create
        wrong bookings are fixed first. After each change we repeat the affected tasks to confirm it worked. The results
        are in Part 5.
      </p>
    </>
  );
}

/* ------------------------------------------------------------ Part 5. Evaluation */
function Evaluation() {
  return (
    <>
      <p>
        We evaluated the prototype with four methods from the course list. Each finding was fixed and checked again, so
        evaluation shaped the design throughout rather than only at the end.
      </p>
      <Table
        head={['Method', 'What it measured', 'Result']}
        rows={[
          ['Cognitive walkthrough', 'Learning and navigation for a first-time user (Mwikali)', '6 issues found, 6 fixed'],
          ['Heuristic evaluation (Nielsen)', 'Usability problems against the ten heuristics', 'Problems found on 10 of 10 heuristics, all addressed'],
          ['Accessibility audit (axe-core, WCAG 2.1 AA)', 'Accessibility barriers on website pages and prototype screens', '59 failing elements before, 0 after'],
          ['Efficiency and data use', 'Steps on the main path; data downloaded on a phone', '13 actions, 3 typed fields; 186 KB first load'],
        ]}
      />

      <h2>1. Cognitive walkthrough</h2>
      <p>
        We walked through the main booking task as Mwikali, asking at each step whether she would know what to do, see the
        right control, understand its effect and notice the feedback.
      </p>
      <Table
        head={['Step', 'Issue found', 'Change made']}
        rows={[
          ['Choose language', 'The language switch was small and in a corner', 'A full-width, labelled language choice at the top of the home screen'],
          ['Check availability', '"Capacity" was unclear', 'Relabelled as "Crates free" with a number'],
          ['Enter quantity', 'Users think in kg, not crates', 'An automatic crate estimate from the kg entered'],
          ['Review charges', 'A total alone did not explain the cost', 'The calculation is shown: crates × days × rate'],
          ['Confirm booking', 'Confirm and Cancel looked alike', 'Confirm is the only filled button; Cancel is a text link'],
          ['Check status', 'Status was shown by colour only', 'A text label and icon on every status'],
        ]}
      />

      <h2>2. Heuristic evaluation</h2>
      <p>
        We reviewed the prototype against Nielsen's ten usability heuristics. The biggest change was to the entry point:
        the first version asked for registration only when a request was started, which did not match how people expect
        an app to work.
      </p>
      <Table
        head={['Heuristic', 'Problem or risk found', 'How the final design meets it']}
        rows={[
          ['Match with the real world (mental model)', 'Sign-in and registration were one screen, shown only mid-task', 'Separate Sign in and Create account pages, like the apps users know; customers sign in with their phone number and a password'],
          ['User control and freedom', 'Staff could not sign out, and roles were switched with a demo toggle', '"See free crates without signing in"; Sign out in the menu and on My account; Back on every step'],
          ['Visibility of system status', 'Signed-in state was easy to miss', 'The signed-in name is always in the menu; a message confirms sign-in and sign-out; saved / pending / failed states'],
          ['Consistency and standards', 'Mixed labels: "Register / sign in", "Sign in or register"', '"Sign in" and "Create an account" used everywhere; one status vocabulary on every screen'],
          ['Error prevention', 'Risk: a new password could be mistyped or easy to guess', 'The password rule is shown before typing; Show lets users check what they typed; easy passwords are refused; Caps Lock warning; the number is checked before an SMS is sent'],
          ['Recognition rather than recall', 'Risk: users forget the format of their number or staff ID', 'Examples in every field (0712 345 678, STAFF-01) and a Show button for the password'],
          ['Flexibility and efficiency of use', 'Returning customers had no account to come back to', 'Returning customers land on their bookings; shortcuts to Check availability and My stored produce'],
          ['Aesthetic and minimalist design', 'The first sign-in page was long (side panel, many hints)', 'One short centred card: two fields, one button; test accounts folded away; each field shows one message at a time'],
          ['Help users recover from errors', 'There was no way to recover a forgotten sign-in', 'Forgot password? resets it with an SMS code; "This number already has an account – Sign in instead"; Retry after a failed request'],
          ['Help and documentation', 'Help was needed at the moment of signing in', 'Hints under each field, "Call the facility" on every screen, and a Help page'],
        ]}
      />

      <h2>Navigation</h2>
      <ul className="doc-list">
        <li>On computers, a sidebar with Home, New request, My bookings and Help; the user card opens My account.</li>
        <li>On phones, a bottom tab bar (Home, New request, My bookings, Account) within thumb reach; it hides during the booking steps, which have their own Continue bar.</li>
        <li>Pages that need an account send the user to sign in, explain why, and return them to the same place afterwards.</li>
        <li>Staff and customers see only their own pages.</li>
      </ul>

      <h2>3. Accessibility audit</h2>
      <p>
        We ran the axe-core 4.10 checker with all WCAG 2.1 level A and AA rules on the website and on 14 prototype screens,
        including every step of the booking, the staff screens, sign-in and account pages.
      </p>
      <Table
        head={['Run', 'Failing elements', 'Rules failed', 'What we changed']}
        rows={[
          ['First run (23 pages)', '59, on 14 of the pages', 'Colour contrast (57), definition-list markup (2)', 'Grey hint text, amber links, green status chips and the amber crate hint were below 4.5:1; two buttons sat inside definition lists'],
          ['After fixes (25 pages, adding Parts 4 and 6)', '0', 'None', 'Four colour tokens darkened (now 5.7:1 to 5.9:1); the buttons moved outside the lists'],
        ]}
      />
      <p>
        Automated checks find only part of what matters, so we also checked by hand: every control works with the keyboard
        and shows focus, every field has a visible label, status is never shown by colour alone, and touch targets are at
        least 44 × 44 pixels. We added larger text (two sizes) and a high-contrast option, which are available before
        signing in.
      </p>

      <h2>4. Efficiency and low-connectivity checks</h2>
      <Table
        head={['Measure', 'Result', 'Requirement']}
        rows={[
          ['Main success path (sign in to booking confirmed)', '13 actions over 8 screens; only 3 typed fields (phone, password, quantity)', 'R12: first-time customers complete a request without help'],
          ['Data downloaded on first load (phone)', '186 KB in 5 requests', 'R22: lightweight on low-cost phones and costly data'],
          ['Requests to other websites', '0 (fonts are bundled with the app)', 'R22, R24: works on a poor connection'],
          ['Lost connection while booking', 'Draft kept; "Not sent – check your connection" with Retry; no false success', 'R24: saved, pending or unsuccessful is always shown'],
          ['Space taken by another customer', 'Booking not made; details kept; three recovery options', 'R13, R23'],
        ]}
      />

      <h2>5. Usability testing with users</h2>
      <p>
        Usability testing with real participants is planned for the poster session, using the tasks and success criteria in
        Part 4 and the test accounts on the prototype's sign-in page. We will record task success, errors, time on task and
        requests for help, and add the results and the changes they lead to here.
      </p>
    </>
  );
}

/* ------------------------------------------------------------ Part 6. Final presentation */
function FinalPresentation() {
  return (
    <>
      <h2>Presentation and report</h2>
      <p>
        Our final presentation covers the problem, users and context, requirements, the three alternatives, the prototype
        and its evaluation. Both open right here on the page, and you can also{' '}
        <Link to="/app">open the final prototype</Link>.
      </p>
      <DocButtons />

      <h2>The final design</h2>
      <p>
        A guided workflow for produce owners (requirements → produce details → inspection → storage and charges → confirm),
        with a compact dashboard for returning customers, direct shortcuts, separate sign-in and account pages, and a staff
        workspace for intake, inspection, allocation and release.
      </p>

      <h2>Answers to the guiding questions</h2>
      <Table
        head={['Guiding question', 'How the final design answers it']}
        rows={[
          ['Does the design meet the main user goal?', 'Yes: a farmer can check space, book storage, track produce and collect it, all from a phone'],
          ['Is it simple and understandable?', 'One step at a time, plain English or Kiswahili, one main button per screen'],
          ['Does it provide clear feedback?', 'Step indicator, crate estimate, itemised charge, saved / pending / failed states and a booking reference'],
          ['Does it prevent and recover from errors?', 'Checks before sending, allocation blocked beyond capacity, recovery options, Retry and Forgot password'],
          ['Does it support users with disabilities?', 'Larger text, high contrast, labels on every field, keyboard use, no colour-only status; 0 WCAG 2.1 AA failures'],
          ['Does it work on low-cost devices or poor connectivity?', 'Mobile-first; 186 KB first load; drafts kept offline; SMS only as a backup'],
          ['Does it avoid manipulation or exclusion?', 'Real crate numbers and prices, no false urgency, consent never pre-ticked, browsing without an account, staff-assisted option'],
          ['Is it appropriate for the local context?', 'Kiswahili, sign-in with a Kenyan phone number, SMS codes, crates of 20 kg, M-Pesa or cash, prices in KES'],
        ]}
      />

      <h2>How the design meets Norman's principles</h2>
      <Table
        head={['Principle', 'How the design supports it']}
        rows={[
          ['Visibility', 'The step indicator and status labels show where the user is and what comes next'],
          ['Feedback', 'Saved / pending / failed states and an on-screen confirmation; SMS is only a later reminder'],
          ['Constraints', 'Allocation is blocked beyond capacity; a reason is required to reject produce'],
          ['Mapping', 'The itemised estimate links crate quantity and duration to the cost'],
          ['Consistency', 'One status vocabulary and one set of sign-in words on every screen'],
          ['Affordance', 'Large, clearly labelled primary buttons'],
        ]}
      />

      <h2>Next steps</h2>
      <p>
        Run the planned usability tests with farmers, traders and staff, fix what they find in order of severity, and
        repeat the affected tasks to confirm each change worked.
      </p>
    </>
  );
}

// Numbered to match the parts of the course brief. Part 1 is the company website itself.
export const PARTS = [
  { n: 2, short: 'Problem domain', title: 'Investigate the problem domain', summary: 'User research, existing systems, users and context, problems, the problem statement, and the requirements from user, task and domain analysis.', Content: () => (<><Research /><Requirements /></>) },
  { n: 3, short: 'Alternatives', title: 'Design alternatives', summary: 'Dashboard-first, guided workflow and service-first designs, with their flows, accessibility and evaluation against design principles.', Content: Alternatives },
  { n: 4, short: 'Prototype', title: 'System prototype and evaluation plan', summary: 'The working prototype, its checklist coverage, success and recovery paths, and the evaluation plan.', Content: Prototype },
  { n: 5, short: 'Evaluation', title: 'Evaluation', summary: 'Cognitive walkthrough, heuristic evaluation, accessibility audit and efficiency checks, with what each one changed.', Content: Evaluation },
  { n: 6, short: 'Final presentation', title: 'Final presentation', summary: 'The presentation, report and final design, and how it answers the guiding questions.', Content: FinalPresentation },
];
