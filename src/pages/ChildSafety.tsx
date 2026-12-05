import { Link } from 'react-router-dom'
import { useReveal } from '../hooks/useReveal'

/* ════════════════════════════════════════════════════════════════
   /child-safety — Child Safety Standards (Google Play Child Safety
   Standards policy for social / messaging apps).

   Google Play rejected the 1.9 update on 27.11.2026 for "Missing
   published standards": the store needs a public page that explicitly
   prohibits CSAE, names the app or developer exactly as on the store
   listing, and gives a child-safety point of contact. The one line in
   the Terms ("abuse of minors") was not enough.

   English only, like the other legal pages. Honest about end-to-end
   encryption: we cannot scan message content, so enforcement rests on
   reports, metadata and what reporters choose to share.
   ════════════════════════════════════════════════════════════════ */

const REPORT_EMAIL = 'technical.support@secretlyapp.com'

export default function ChildSafety() {
  const ref = useReveal()

  return (
    // Текст только на английском: lang/dir, чтобы при арабском интерфейсе
    // (RTL) знаки препинания и нумерация не переворачивались.
    <div ref={ref} lang="en" dir="ltr">
      <section className="page-hero">
        <div className="container">
          <p className="page-hero__kicker">Legal</p>
          <h1 className="page-hero__title">Child Safety Standards</h1>
          <p className="page-hero__sub">
            Secretly: Secure Messenger · Last updated 27 November 2026
          </p>
        </div>
      </section>
      <div className="divider" />

      <section className="section">
        <div className="container">
          <div className="prose">

          <h2>1. Who these standards apply to</h2>
          <p>
            These standards apply to <strong>Secretly: Secure Messenger</strong> on
            Google Play, the App Store and desktop, published by{' '}
            <strong>Secretly LLC</strong>, the developer name shown on our Google
            Play listing. The legal entity behind the app is SIA Secretly,
            Reg. No. 40203722244, Latvia. They apply to every user, account,
            profile, chat, group and room on Secretly, together with our{' '}
            <Link to="/terms-of-service">Terms of Service</Link>.
          </p>

          <h2>2. Zero tolerance for child sexual abuse and exploitation</h2>
          <p>
            Secretly strictly prohibits <strong>child sexual abuse and exploitation
            (CSAE)</strong> and <strong>child sexual abuse material (CSAM)</strong> in
            any form. You must not use Secretly to:
          </p>
          <ul>
            <li>create, share, request, store or link to child sexual abuse material, including drawn, edited or computer-generated imagery;</li>
            <li>groom a child, or contact a child for any sexual purpose;</li>
            <li>sexualise minors in text, images, audio, video, stickers, profile names or avatars;</li>
            <li>sextort, threaten or coerce a child, or trade in images of a child;</li>
            <li>traffic, advertise or solicit children for sexual purposes;</li>
            <li>organise, encourage or help any of the above, or create groups or rooms for it.</li>
          </ul>
          <p>
            Breaking these rules leads to permanent removal from Secretly and a
            report to the authorities. There are no warnings and no second chances.
          </p>

          <h2>3. Minimum age</h2>
          <p>
            Secretly is not intended for children under 13, or under the minimum
            age required by local law. If we learn that a child below that age is
            using Secretly, we remove the account.
          </p>

          <h2>4. How to report</h2>
          <ul>
            <li>
              <strong>In the app:</strong> open the person&rsquo;s profile or the
              room details, tap <em>Report</em>, choose <em>Unsafe or illegal
              content</em> and describe what happened. You can block the person
              or room in the same step.
            </li>
            <li>
              <strong>By e-mail:</strong>{' '}
              <a href={`mailto:${REPORT_EMAIL}?subject=Child%20safety%20report`}>{REPORT_EMAIL}</a>,
              subject &ldquo;Child safety report&rdquo;. Include the profile ID or
              room name and the date and time.
            </li>
            <li>
              <strong>Do not send us images or videos of abuse.</strong> Sharing
              them is a crime, even to report them. Describe what you saw instead;
              we will tell you how to preserve evidence for the police.
            </li>
            <li>
              <strong>If a child is in immediate danger,</strong> call your local
              emergency number (112 in the EU) or the police first.
            </li>
          </ul>

          <h2>5. What we do with a report</h2>
          <ul>
            <li>We review child safety reports before any other report.</li>
            <li>We suspend and permanently ban the accounts involved and remove them from search and public directories.</li>
            <li>We preserve the information we hold about those accounts so that it is available to law enforcement.</li>
            <li>
              We report child sexual abuse material and exploitation to the
              competent authorities: the State Police of Latvia (Valsts policija)
              and, where appropriate, the National Center for Missing &amp;
              Exploited Children (NCMEC) and national hotlines.
            </li>
            <li>We respond to lawful requests from law enforcement in child safety cases without delay.</li>
          </ul>

          <h2>6. What end-to-end encryption means here</h2>
          <p>
            Messages, files and one-to-one calls on Secretly are end-to-end
            encrypted. We cannot read them, and we do not scan them. That does not
            put anyone beyond our rules: we act on reports from users, on what a
            reporter chooses to share from their own device, and on the limited
            data we do hold, such as profile IDs, public profile details, group
            titles and account activity. Encryption is never a reason for us to
            ignore a report.
          </p>

          <h2>7. Laws we comply with</h2>
          <p>
            We comply with the child protection laws that apply to us, including
            the laws of the Republic of Latvia and the European Union on child
            sexual abuse, and we cooperate with the authorities of other countries
            through lawful channels.
          </p>

          <h2>8. Child safety point of contact</h2>
          <p>
            Yurii Arkhanhelskyi, Member of the Board, SIA Secretly<br />
            E-mail: <a href={`mailto:${REPORT_EMAIL}?subject=Child%20safety`}>{REPORT_EMAIL}</a>
          </p>
          <p>
            Related: <Link to="/terms-of-service">Terms of Service</Link>,{' '}
            <Link to="/privacy-policy">Privacy Policy</Link>,{' '}
            <Link to="/contact">Contact</Link>.
          </p>

          </div>
        </div>
      </section>
    </div>
  )
}
