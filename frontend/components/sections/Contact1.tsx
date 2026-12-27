// frontend/components/sections/Contact1.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useCreateContactMutation } from '@/integrations/hooks';
import { trackGenerateLead } from '@/utils/analytics';
import { useStaticSiteSetting } from '@/utils/staticSiteSettings';

import { SITE_MEDIA_FALLBACKS } from '@/components/layout/siteAssets';
import {
  cx,
  resolveLocaleForApi,
  resolveLocaleForLinks,
  normalizeContactInfoSettingValue,
  normalizeContactSectionSettingValue,
  type ContactInfo,
  type ContactSection,
  type ContactCreateInput,
} from '@/integrations/shared';

const CONTACT_COPY = {
  de: {
    headline: 'Kontakt aufnehmen',
    intro:
      'Beschreiben Sie kurz Ihr Projekt, Ziel und den aktuellen Stand. Ich melde mich mit einer realistischen technischen Einschaetzung.',
    phone: 'Telefon',
    email: 'E-Mail',
    address: 'Adresse',
    formTitle: 'Nachricht senden',
    name: 'Ihr Name',
    emailAddress: 'E-Mail-Adresse',
    phoneField: 'Telefon',
    subject: 'Betreff',
    message: 'Nachricht',
    submit: 'Nachricht senden',
    // Paket CTA'si ?paket= ile geldiginde konu alanina yazilir
    package_subject_prefix: 'Paketanfrage',
  },
  en: {
    headline: 'Get in touch',
    intro:
      'Tell me briefly about your project, goal, and current state. I will reply with a realistic technical assessment.',
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    formTitle: 'Leave a message',
    name: 'Your name',
    emailAddress: 'Email address',
    phoneField: 'Your phone',
    subject: 'Subject',
    message: 'Message',
    submit: 'Send Message',
    package_subject_prefix: 'Package enquiry',
  },
  tr: {
    headline: 'İletişime geçin',
    intro:
      'Projenizi, hedefinizi ve mevcut durumu kısaca anlatın. Size gerçekçi bir teknik değerlendirme ile dönüş yaparım.',
    phone: 'Telefon',
    email: 'E-posta',
    address: 'Adres',
    formTitle: 'Mesaj gönder',
    name: 'Adınız',
    emailAddress: 'E-posta adresi',
    phoneField: 'Telefon',
    subject: 'Konu',
    message: 'Mesaj',
    submit: 'Mesaj gönder',
    package_subject_prefix: 'Paket teklifi',
  },
} as const;

export default function Contact1({ pageHeading = false }: { pageHeading?: boolean } = {}) {
  const Heading = pageHeading ? 'h1' : 'h2';
  const Subheading = pageHeading ? 'h2' : 'h3';
  const pathname = usePathname() || '/';
  const localeForLinks = useMemo(() => resolveLocaleForLinks(pathname, 'de'), [pathname]);
  const localeForApi = useMemo(() => resolveLocaleForApi(pathname), [pathname]);
  const copy = CONTACT_COPY[localeForLinks as keyof typeof CONTACT_COPY] ?? CONTACT_COPY.de;

  const { value: contactInfoSettingValue } = useStaticSiteSetting({
    key: 'contact_info',
    ...(localeForApi ? { locale: localeForApi } : {}),
  });

  const { value: contactSectionSettingValue } = useStaticSiteSetting({
    key: 'contact_section',
    ...(localeForApi ? { locale: localeForApi } : {}),
  });

  const contactInfo: ContactInfo = useMemo(
    () => normalizeContactInfoSettingValue(contactInfoSettingValue),
    [contactInfoSettingValue],
  );

  const section: ContactSection = useMemo(
    () => normalizeContactSectionSettingValue(contactSectionSettingValue),
    [contactSectionSettingValue],
  );

  const phone = (contactInfo.phone || contactInfo.phones?.[0] || '').trim();
  const email = (contactInfo.email || '').trim();
  const skype = (contactInfo.skype || '').trim();
  const address = (contactInfo.address || '').trim();

  const [createContact, { isLoading }] = useCreateContactMutation();

  const [name, setName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  // honeypot (BE: website)
  const [website, setWebsite] = useState('');

  // Paket sayfasindaki "teklif al" dugmeleri buraya `?paket=<kod>` ile gelir.
  // Konu alanini onceden doldurmazsak parametre gorunmez kalir ve gelen
  // mesajdan hangi paketin sorulduğu anlasilmaz.
  //
  // `useSearchParams` yerine dogrudan location: bu bilesen statik uretilen
  // sayfalarda da kullaniliyor ve arama parametresi okumak orada Suspense
  // sinirina zorluyor. Etki yalnizca istemcide, ilk boyamadan sonra.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const query = new URLSearchParams(window.location.search);
    const paket = query.get('paket');
    if (!paket) return;
    const readable = paket
      .split('-')
      .filter(Boolean)
      .map((word) => word.charAt(0).toLocaleUpperCase(localeForApi || 'tr') + word.slice(1))
      .join(' ');
    const heading = query.get('baslik') || readable;
    const project = query.get('proje');
    const modules = query.getAll('modul').slice(0, 6).join(', ');
    const selection = [heading, project, modules].filter(Boolean).join(' · ');
    setSubject(current => current || `${copy.package_subject_prefix}: ${selection}`.slice(0, 150));
  }, [copy.package_subject_prefix, localeForApi]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: ContactCreateInput = {
      name: name.trim(),
      email: emailInput.trim(),
      phone: phoneInput.trim(),
      subject: subject.trim(),
      message: message.trim(),
      ...(website.trim() ? { website: website.trim() } : {}),
    };

    // minimal sanity (BE zaten validate eder)
    if (!payload.name || !payload.email || !payload.message) return;

    try {
      await createContact(payload).unwrap();
      if (!website.trim()) trackGenerateLead('contact_form');

      setName('');
      setEmailInput('');
      setPhoneInput('');
      setSubject('');
      setMessage('');
      setWebsite('');
    } catch {
      // toast bağlamak istersen burada
    }
  };

  return (
    <section
      id="contact"
      className="section-contact-1 bg-900 position-relative pt-150 pb-lg-250 pb-150 overflow-hidden"
    >
      <div className="container position-relative z-1">
        <Heading className="ds-3 mt-3 mb-3 text-primary-1">{section.headline || copy.headline}</Heading>

        <span className="fs-5 fw-medium text-200">{section.intro || copy.intro}</span>

        <div className="row mt-8">
          <div className="col-lg-4 d-flex flex-column">
            {/* PHONE */}
            {phone ? (
              <div className="d-flex align-items-center mb-4 position-relative d-inline-flex">
                <div className="bg-white icon-flip position-relative icon-shape icon-xxl border-linear-2 border-2 rounded-4">
                  <i className="ri-phone-fill text-primary-1 fs-26" />
                </div>
                <div className="ps-3">
                  <span className="text-400 fs-5">
                    {section.cards?.phone_label || copy.phone}
                  </span>
                  <Subheading className="h6 mb-0">{phone}</Subheading>
                </div>
                <Link
                  href={`tel:${phone}`}
                  className="position-absolute top-0 start-0 w-100 h-100"
                  aria-label="Phone"
                />
              </div>
            ) : null}

            {/* EMAIL */}
            <div className="d-flex align-items-center mb-4 position-relative d-inline-flex">
              <div className="bg-white icon-flip position-relative icon-shape icon-xxl border-linear-2 border-2 rounded-4">
                <i className="ri-mail-fill text-primary-1 fs-26" />
              </div>
              <div className="ps-3">
                <span className="text-400 fs-5">{section.cards?.email_label || copy.email}</span>
                <Subheading className="h6 mb-0">{email || '-'}</Subheading>
              </div>
              {email ? (
                <Link
                  href={`mailto:${email}`}
                  className="position-absolute top-0 start-0 w-100 h-100"
                  aria-label="Email"
                />
              ) : null}
            </div>

            {/* SKYPE */}
            {skype ? (
              <div className="d-flex align-items-center mb-4 position-relative d-inline-flex">
                <div className="bg-white icon-flip position-relative icon-shape icon-xxl border-linear-2 border-2 rounded-4">
                  <i className="ri-skype-fill text-primary-1 fs-26" />
                </div>
                <div className="ps-3">
                  <span className="text-400 fs-5">{section.cards?.skype_label || 'Skype'}</span>
                  <Subheading className="h6 mb-0">{skype}</Subheading>
                </div>
                <Link
                  href={`skype:${encodeURIComponent(skype)}?chat`}
                  className="position-absolute top-0 start-0 w-100 h-100"
                  aria-label="Skype"
                />
              </div>
            ) : null}

            {/* ADDRESS */}
            <div className="d-flex align-items-center mb-4 position-relative d-inline-flex">
              <div className="bg-white icon-flip position-relative icon-shape icon-xxl border-linear-2 border-2 rounded-4">
                <i className="ri-map-2-fill text-primary-1 fs-26" />
              </div>
              <div className="ps-3">
                <span className="text-400 fs-5">{section.cards?.address_label || copy.address}</span>
                <Subheading className="h6 mb-0">{address || '-'}</Subheading>
              </div>
              {address ? (
                <Link
                  href={`https://www.google.com/maps?q=${encodeURIComponent(address)}`}
                  className="position-absolute top-0 start-0 w-100 h-100"
                  aria-label="Address"
                />
              ) : null}
            </div>
          </div>

          <div className="col-lg-7 offset-lg-1 ps-lg-0 pt-5 pt-lg-0">
            <div className="position-relative">
              <div className="position-relative z-2">
                <Subheading className="h3 text-100">{section.form?.title || copy.formTitle}</Subheading>

                <form onSubmit={onSubmit}>
                  <div className="row mt-3">
                    {/* honeypot hidden */}
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="d-none"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    <div className="col-md-6">
                      <label className="mb-1 mt-3 text-100" htmlFor="name">
                        {section.form?.name_label || copy.name}{' '}
                        <span aria-hidden="true">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control border rounded-3"
                        id="name"
                        name="name"
                        placeholder={section.form?.name_ph || 'Orhan Güzel'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="mb-1 mt-3 text-100" htmlFor="email">
                        {section.form?.email_label || copy.emailAddress}{' '}
                        <span aria-hidden="true">*</span>
                      </label>
                      <input
                        type="email"
                        className="form-control border rounded-3"
                        id="email"
                        name="email"
                        placeholder={section.form?.email_ph || 'orhanguzell@gmail.com'}
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="mb-1 mt-3 text-100" htmlFor="phone">
                        {section.form?.phone_label || copy.phoneField}
                      </label>
                      <input
                        type="text"
                        className="form-control border rounded-3"
                        id="phone"
                        name="phone"
                        placeholder={section.form?.phone_ph || '+49 172 384 6068'}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="mb-1 mt-3 text-100" htmlFor="subject">
                        {section.form?.subject_label || copy.subject}
                      </label>
                      <input
                        type="text"
                        className="form-control border rounded-3"
                        id="subject"
                        name="subject"
                        placeholder={section.form?.subject_ph ?? ''}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label className="mb-1 mt-3 text-100" htmlFor="message">
                        {section.form?.message_label || copy.message}{' '}
                        <span aria-hidden="true">*</span>
                      </label>
                      <textarea
                        className="form-control border rounded-3 pb-10"
                        id="message"
                        name="message"
                        placeholder={section.form?.message_ph ?? ''}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        className={cx('btn btn-gradient mt-3', isLoading && 'disabled')}
                        disabled={isLoading}
                      >
                        {section.form?.submit || copy.submit}
                        <i className="ri-arrow-right-up-line" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              <div className="z-0 bg-primary-dark rectangle-bg z-1 rounded-3" />
            </div>
          </div>
        </div>
      </div>

      <div className="scroll-move-right position-absolute bottom-0 start-50 translate-middle-x bg-900 overflow-hidden">
        <div className="img-custom-anim-top">
          <h3 className="stroke fs-280 text-lowercase text-900 mb-0 lh-1">
            {section.marquee || SITE_MEDIA_FALLBACKS.brandName}
          </h3>
        </div>
      </div>
    </section>
  );
}
