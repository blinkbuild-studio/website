import { Seo } from '../seo/Seo'
import { Container } from '../components/ui'
import { site } from '../data/site'

export default function Privacy() {
  return (
    <>
      <Seo
        title="Privacy Policy"
        description="Privacy Policy for blinkbuild.studio: how we collect, use, and protect information submitted through our website."
        path="/privacy-policy/"
      />
      <section className="bg-[var(--color-bg)] py-14 sm:py-20">
        <Container className="max-w-3xl">
          <h1 className="display text-5xl text-ink">Privacy Policy</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">Last updated: December 2026</p>

          <div className="mt-10 space-y-6 text-[17px] leading-relaxed text-[var(--color-muted)]">
            <p>
              This Privacy Policy explains how {site.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, and
              protects information when you visit this website or submit an inquiry through our contact form.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Information We Collect</h2>
            <p>
              When you submit our project inquiry form, we collect the information you provide directly, such as
              your name, business name, email address, phone number, location, service interest, budget range, and
              project description. We do not collect financial or payment information through this website.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">How We Use Your Information</h2>
            <p>
              Information submitted through our contact form is used solely to respond to your inquiry and discuss
              your project. We do not sell or rent your information to third parties.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Third-Party Services</h2>
            <p>
              Our contact form is delivered to our inbox by FormSubmit (formsubmit.co). Please refer to that
              provider&rsquo;s own privacy policy for how they handle submitted data.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">The Project Planner</h2>
            <p>
              What you choose in the project planner is kept in your own browser, so you can come back to it. It
              reaches us only if you send it through the contact form or by email. &ldquo;Start again&rdquo; clears it.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Cookies and Analytics</h2>
            <p>
              This website may use standard analytics tools (such as Google Analytics) to understand aggregate
              visitor behavior, once configured. These tools may use cookies in line with their own privacy
              policies.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Your Rights</h2>
            <p>
              You may request that we delete any information you&rsquo;ve submitted to us by contacting us at{' '}
              {site.email}.
            </p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. Changes will be posted on this page.</p>

            <h2 className="pt-4 text-2xl font-extrabold text-ink">Contact</h2>
            <p>If you have questions about this Privacy Policy, please contact us at {site.email}.</p>
          </div>
        </Container>
      </section>
    </>
  )
}
