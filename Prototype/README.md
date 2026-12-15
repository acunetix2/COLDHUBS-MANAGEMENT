# Cold Storage Management System – Prototype

Interactive React prototype of **Alternative 2: Guided Workflow**, with a compact dashboard
(from Alternative 1) and direct shortcuts (from Alternative 3), as selected in section 9.2 of the report.

## Run it

```bash
npm install
npm run dev      # open http://localhost:5173
npm run build    # production build in dist/
```

## Screens (report section 10.3)

| Report | Where in the prototype |
| --- | --- |
| S1 Welcome / Home | Home (language switch, shortcuts, compact dashboard) |
| S2 Requirements & availability | Home → Check availability, and step 1 of the request |
| S3 Sign in / create account | The first screen of the prototype; separate Sign in and Create account pages |
| S4 Produce submission | Step 2 – Produce details |
| S5 Inspection status | Step 3 – Inspection |
| S6 Storage & charge review | Step 4 – Storage & charges, step 5 – Confirm |
| S7 Booking confirmation | After Confirm booking |
| S8 Stored produce / collection | My Bookings → a booking |
| S9 My bookings | My Bookings |
| T1 Staff intake & inspection | Prototype controls → View as Staff |
| T2 Staff allocation & release | Staff → Allocation & release |

## Prototype controls (sidebar, or the menu on mobile)

- **View as Customer / Staff** – switch role.
- **Simulate no connection** – shows the saved / pending / failed states and "Not sent – Retry".
- **Another customer takes space while booking** – triggers the error-recovery path (section 10.5)
  when pressing Confirm booking: only 10 crates free, details kept, three recovery options.
- **Sign in as returning customer** – loads booking history (a booking that is ready for collection).
- **Reset prototype** – start again.

Kiswahili strings are a first draft and should be checked by a native speaker before user testing.

## Company website (PixelPath Technologies)

Opening the app shows the PixelPath Technologies website first. The red **Open Cold Storage system** button in the
header opens the prototype (`#/app`), and **PixelPath website** in the prototype's menu goes back.
The website follows the same structure and visual style as the group's earlier course registration (Somo) site.

| Page | Route | Contents |
|------|-------|----------|
| **Home** | `#/site` | Company description, what we do, featured project, developers, contact call to action |
| **Projects** | `#/site/projects` | Cold Storage project, other projects, **presentation (.pptx)** and **report (.docx)** opened in the page, case study, how to try the prototype |
| **Case study** | `#/site/projects/cold-storage/1` to `/5` | Research, requirements, three alternatives, prototype and evaluation plan, final design |
| **Contacts** | `#/site/contact` | Contact form and details, plus the four developers |
| **Team** | `#/site/team`, `#/site/team/<id>` | Company structure and a profile page for each developer |

Company details, team profiles and projects live in `src/site/data.js`; the case-study text is in `src/site/deliverables.jsx`.
To update the documents, replace the files in `public/docs/` and keep the same names.

## Signing in (test accounts)

The prototype opens on a **Sign in** page. Farmers and traders sign in with their phone number and a password; staff
sign in with a staff ID and password. Each page is one short card. Open **Test accounts** and press **Use** to fill one in.

| Account | Sign in with | Password |
|---------|--------------|----------------|
| Farmer or trader (returning, with bookings) | `0712 345 678` | `farmer123` |
| Facility staff (Otieno) | `STAFF-01` | `staff123` |
| New customer | **Create an account** | SMS code `4821` |

"Just checking? See free crates without signing in" lets visitors browse without an account. Pages that need an account
send them to sign in, explain why, and return them afterwards. **Forgot password?** resets it with an SMS code.

## HCI review (Nielsen's heuristics)

| Heuristic | How the prototype meets it |
|-----------|----------------------------|
| Match with the real world (mental model) | Separate Sign in and Create account pages; phone number and password; produce in kg, storage in crates |
| Visibility of system status | Signed-in name in the menu, step indicator, saved / pending / failed states, status labels with icons |
| User control and freedom | Browse without an account, Back on every step, Cancel request, Sign out for customers and staff |
| Consistency and standards | One set of labels ("Sign in", "Create an account") and one status vocabulary on every screen |
| Error prevention | Password rule shown before typing, Show password, easy passwords refused, Caps Lock warning, allocation blocked beyond capacity, review before sending |
| Recognition rather than recall | Examples in every field, Show password, crate estimate from kg, itemised charge |
| Flexibility and efficiency | Returning customers land on their bookings; shortcuts; test accounts with **Use** |
| Aesthetic and minimalist design | Customer and staff tabs show only their own fields; one primary button per screen |
| Help users recover from errors | Forgot password, "already has an account – Sign in instead", recovery options when space runs out, Retry |
| Help and documentation | Hints under each field, Call the facility on every screen, Help page |

Navigation: a sidebar on computers, and a bottom tab bar on phones (hidden during the booking steps, which have their
own Continue bar). The user card opens **My account** (language, display, change password, sign out).
