'use client';

import { useMemo } from "react";
import ThemeSwitch from "@/components/elements/ThemeSwitch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStaticSiteSetting } from "@/utils/staticSiteSettings";
import { pickSocialUrl, resolveLocaleForApi, resolveLocaleForLinks } from "@/integrations/shared";
import Menu from "../Menu";
import OffCanvas from "../OffCanvas";
import SiteLogo from "../SiteLogo";
import { useSiteMedia } from "../siteAssets";
import LocaleSwitcher from "../LocaleSwitcher";
import { copy as cartCopy } from "@/components/website-offer/copy";
import { websiteAccountPath, websiteCartPath } from "@/components/website-offer/websiteCart";

export default function Header1({ scroll, handleMobileMenu, isOffCanvas, handleOffCanvas }: any) {
    const pathname = usePathname() || "/";
    const localeForLinks = useMemo(() => resolveLocaleForLinks(pathname, "de"), [pathname]);
    const localeForApi = useMemo(() => resolveLocaleForApi(pathname), [pathname]);

    const { brandName, brandShort } = useSiteMedia({ locale: localeForApi ?? localeForLinks });
    const brandLabel = brandShort || brandName;
    const commerce = cartCopy[localeForLinks as keyof typeof cartCopy] ?? cartCopy.en;

    const { value: socialsRowValue } = useStaticSiteSetting({
        key: "socials",
        locale: localeForApi ?? localeForLinks,
    });

    const socialsValue = socialsRowValue;
    const socials = useMemo(() => {
        const facebook = pickSocialUrl(socialsValue, "facebook");
        const x = pickSocialUrl(socialsValue, "x") || pickSocialUrl(socialsValue, "twitter");
        const linkedin = pickSocialUrl(socialsValue, "linkedin");
        const github = pickSocialUrl(socialsValue, "github");
        const instagram = pickSocialUrl(socialsValue, "instagram");
        return { facebook, x, linkedin, github, instagram };
    }, [socialsValue]);

    return (
        <>
            <header>
                <nav className={`navbar navbar-expand-lg navbar-light w-100 flex-nowrap z-999 p-0 ${scroll ? "navbar-stick" : ""}`} style={{ position: `${scroll ? "fixed" : "relative"}`, top: `${scroll ? "0" : "auto"}` }}>
                    <a href="#" className="navbar-menu p-4 text-center square-100 menu-tigger icon_80 icon-shape d-none d-md-flex" data-bs-target=".offCanvas__info" aria-controls="offCanvas__info" onClick={handleOffCanvas} aria-label="Open menu">
                        <i className="ri-menu-2-line" />
                    </a>
                    <div className="container site-header-content py-3 px-0">
                        <Link className="navbar-brand d-flex main-logo align-items-center ms-lg-0 ms-md-5 ms-3" href={`/${localeForLinks}`}>
                            <SiteLogo className="me-2" alt={brandName} sizes="32px" />
                            {brandLabel !== 'GZL Teknoloji' && <span className="fs-4 ms-2">{brandLabel}</span>}
                        </Link>
                        <div className="d-none d-lg-flex">
                            <div className="collapse navbar-collapse" id="navbarSupportedContent">
                                <Menu />
                            </div>
                        </div>
                        <LocaleSwitcher />
                        <div className="navbar-social d-flex align-items-center pe-5 pe-lg-0 me-5 me-lg-0">
                            <div className="d-md-flex d-none gap-3">
                                {socials.facebook ? (
                                    <a href={socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                                        <i className="ri-facebook-circle-fill fs-18" />
                                    </a>
                                ) : null}
                                {socials.x ? (
                                    <a href={socials.x} target="_blank" rel="noreferrer" aria-label="X (Twitter)">
                                        <i className="ri-twitter-x-fill fs-18" />
                                    </a>
                                ) : null}
                                {socials.linkedin ? (
                                    <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                                        <i className="ri-linkedin-fill fs-18" />
                                    </a>
                                ) : null}
                                {socials.github ? (
                                    <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                                        <i className="ri-github-fill fs-18" />
                                    </a>
                                ) : null}
                                {socials.instagram ? (
                                    <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                                        <i className="ri-instagram-fill fs-18" />
                                    </a>
                                ) : null}
                            </div>
                            <Link prefetch={false} href={websiteCartPath(localeForLinks)} className="d-none d-md-inline-flex align-items-center ms-3 fs-5" aria-label={commerce.cart}>
                                <i className="ri-shopping-cart-2-line" aria-hidden="true" />
                            </Link>
                            <a href={websiteAccountPath(localeForLinks)} className="d-none d-md-inline-flex align-items-center ms-3 fs-5" aria-label={commerce.account}>
                                <i className="ri-user-3-line" aria-hidden="true" />
                            </a>
                            <div className="burger-icon burger-icon-white border rounded-3" onClick={handleMobileMenu} role="button" tabIndex={0} aria-label="Toggle navigation menu">
                                <span className="burger-icon-top" />
                                <span className="burger-icon-mid" />
                                <span className="burger-icon-bottom" />
                            </div>
                        </div>
                    </div>
                    <ThemeSwitch />
                </nav>
                {/* offCanvas-menu */}
                <OffCanvas isOffCanvas={isOffCanvas} handleOffCanvas={handleOffCanvas} />
            </header>
        </>
    );
}
