import { notFound } from 'next/navigation';
import SubpageHeader from '@/components/SubpageHeader';
import { policies } from '@/lib/catalog';

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policies.find((item) => item.slug === slug);
  if (!policy) notFound();
  const relatedPolicies = policies.filter((item) => policy.relatedSlugs?.includes(item.slug));

  return (
    <main className="policy-page">
      <SubpageHeader />
      <header className="policy-hero">
        <div className="policy-hero-grid">
          <div>
            <span>{policy.category || 'Policy'}</span>
            <h1>{policy.title}</h1>
            <p>{policy.summary}</p>
          </div>
          <aside className="policy-summary-card" aria-label={`${policy.title} summary`}>
            <span>Policy snapshot</span>
            <strong className="policy-section-count">{policy.sections.length} sections</strong>
            <p>{policy.callout || policy.summary}</p>
          </aside>
        </div>
        <div className="policy-meta" aria-label="Policy highlights">
          {(policy.meta || []).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </header>

      <div className="policy-layout">
        <aside className="policy-index" aria-label="Policy section index">
          <strong>On this page</strong>
          {policy.sections.map((section) => (
            <a key={section.heading} href={`#${section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
              {section.heading}
            </a>
          ))}
        </aside>

        <div className="policy-content">
          {policy.callout ? (
            <div className="policy-callout">
              <strong>Good to know</strong>
              <p>{policy.callout}</p>
            </div>
          ) : null}
          <div className="policy-support-note">
            <strong>Need help reviewing this policy?</strong>
            <p>Contact Customer Care with the page name, product name, order number, or checkout context that raised the question. Do not include card numbers or passwords in support messages.</p>
          </div>
          <div className="policy-ownership-note">
            <strong>Ownership & Authorization</strong>
            <p>All KAYVORA policies are issued and maintained by KAYVORA, the company responsible for this storefront. Policy text, storefront content, product presentation, images, logos, page design, and related customer-facing materials are owned by or authorized for use by KAYVORA unless a third-party owner is expressly identified.</p>
          </div>

          <div className="policy-sections">
            {policy.sections.map((section) => (
              <section key={section.heading} id={section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
                {section.items ? (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {relatedPolicies.length > 0 ? (
            <section className="related-policies" aria-label="Related policies">
              <div>
                <span>Related reading</span>
                <h2>Keep exploring KAYVORA policies</h2>
              </div>
              <div>
                {relatedPolicies.map((item) => (
                  <a key={item.slug} href={`/policies/${item.slug}`}>
                    <strong>{item.title}</strong>
                    <span>{item.summary}</span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
