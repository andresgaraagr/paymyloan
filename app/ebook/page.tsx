"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Caveat, Lora } from "next/font/google";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import EbookLogo from "./EbookLogo";
import "./ebook.css";

/* /ebook (handoff v1.16). Landing de las guías gratis. No esta enlazada desde ningun menu.
   El envio por correo y el guardado del lead no existen todavia: al enviar solo se muestra el
   estado final, sin simular que salio un correo y sin guardar nada. */

const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: "700", variable: "--font-caveat", display: "swap" });

type GuideId = "borrower" | "lender" | "affiliate";
const GUIDE_ORDER: GuideId[] = ["borrower", "lender", "affiliate"];

const PROBLEM_ART: { img: string; tools: string[] }[] = [
  { img: "/ebook/problem-1.jpg", tools: ["google", "zillow", "realtor", "excel", "claude"] },
  { img: "/ebook/problem-2.jpg", tools: ["gmail", "text", "bank", "excel"] },
  { img: "/ebook/problem-3.jpg", tools: ["google", "groups", "gmail", "text", "powerpoint"] },
  { img: "/ebook/problem-4.jpg", tools: ["gmail", "text", "title", "insurance"] },
  { img: "/ebook/problem-5.jpg", tools: ["bank", "quickbooks", "excel"] },
  { img: "/ebook/problem-6.jpg", tools: ["gmail", "text", "payoff"] },
];
const STEP_ICONS = ["deal", "analyze", "pitch", "tc", "pay", "payoff"];

/* pmL con la L en el color de acento. */
function Pm({ text }: { text: string }) {
  const parts = text.split("pmL");
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              pm<b className="eb-L">L</b>
            </>
          )}
          {p}
        </Fragment>
      ))}
    </>
  );
}

type GuideCopy = { id: string; role: string; forWho: string; title: string; script: string; line: string; inside: string[] };

function GuideTitle({ g }: { g: GuideCopy }) {
  return (
    <>
      <Pm text={g.title} />
      {g.script && (
        <>
          {" "}
          <span className="eb-cav">{g.script}</span>
        </>
      )}
    </>
  );
}

/* Textos de las portadas: son arte del libro, iguales en los dos idiomas. */
const COVER: Record<GuideId, ReactNode> = {
  borrower: (
    <>
      Become a<br />
      pm<b className="eb-L">L</b>
      <br />
      Magnet
    </>
  ),
  lender: (
    <>
      Private Money
      <br />
      Lending:
      <br />
      <span className="eb-cav">The Problem</span>
    </>
  ),
  affiliate: (
    <>
      pm<b className="eb-L">L</b>
      <br />
      Affiliates
    </>
  ),
};

function Face({ id, size }: { id: GuideId; size?: "sm" | "xs" }) {
  return (
    <span className={`eb-face eb-face--${id}${size ? ` eb-face--${size}` : ""}`} aria-hidden="true">
      <span className="eb-face__in">
        <span className="eb-face__brand">
          pm<b className="eb-L">L</b>
        </span>
        <span className="eb-face__rule" />
        <span className="eb-face__t">{COVER[id]}</span>
        <span className="eb-face__art" />
      </span>
    </span>
  );
}

/* "{borrower:Borrower} signs" -> chip de color + texto. */
function Roles({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\{(\w+):([^}]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <span key={m.index} className={`eb-who eb-who--${m[1]}`}>
        {m[2]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validPhone(v: string) {
  const d = v.replace(/\D/g, "");
  return d.length === 10 || (d.length === 11 && d[0] === "1");
}

type Lead = { picked: GuideId[]; first: string; email: string };

function EbookBody() {
  const { t } = useSite();
  const e = t.uiV16;
  const [picked, setPicked] = useState<GuideId[]>([]);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [lead, setLead] = useState<Lead | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const many = picked.length >= 2;
  const guideById = (id: GuideId) => e.guides.find((g) => g.id === id) as GuideCopy;

  const errors = attempted
    ? {
        roles: picked.length === 0,
        first: first.trim().length === 0,
        last: last.trim().length === 0,
        email: !EMAIL_RE.test(email.trim()),
        phone: !validPhone(phone),
      }
    : { roles: false, first: false, last: false, email: false, phone: false };
  const anyError = Object.values(errors).some(Boolean);

  const toggle = (id: GuideId) => setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (lead) return;
    setAttempted(true);
    const bad = {
      roles: picked.length === 0,
      first: first.trim().length === 0,
      last: last.trim().length === 0,
      email: !EMAIL_RE.test(email.trim()),
      phone: !validPhone(phone),
    };
    if (Object.values(bad).some(Boolean)) {
      const target = bad.roles ? "eb_role_borrower" : bad.first ? "eb_first" : bad.last ? "eb_last" : bad.email ? "eb_email" : "eb_phone";
      document.getElementById(target)?.focus();
      return;
    }
    // Sin backend: no se envia ni se guarda nada (ver AFTER-SUBMIT.md, "Not built yet").
    setLead({ picked: GUIDE_ORDER.filter((id) => picked.includes(id)), first: first.trim(), email: email.trim() });
  };

  useEffect(() => {
    if (!lead) return;
    doneRef.current?.focus({ preventScroll: true });
    const p = panelRef.current;
    if (p) {
      const top = p.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) p.scrollIntoView({ block: "start" });
    }
  }, [lead]);

  const goBack = () => {
    setLead(null);
    setTimeout(() => emailRef.current?.focus(), 0);
  };

  const lenderPicked = lead?.picked.includes("lender") ?? false;
  const single = picked.length === 1 ? guideById(picked[0]) : null;
  const done = lead !== null;

  const fieldProps = (bad: boolean) => ({ "aria-invalid": bad ? (true as const) : undefined });

  return (
    <div className={`eb ${lora.variable} ${caveat.variable}`} data-state={done ? "done" : "form"} data-one-guide={picked.length === 1 ? "" : undefined}>
      <header className="eb-hd">
        <EbookLogo />
        <span className="eb-hd__by">
          {e.bylinePre} <b>{e.bylineName}</b>
          {e.bylinePost}
        </span>
      </header>

      <main className="eb-fraz">
        <div className="eb-fraz__in">
          <section className="eb-fraz__main" aria-labelledby="eb-fraz-h">
            <div className="eb-fraz__head">
              <p className="eb-kick">{e.before}</p>
              <h1 className="eb-fraz__h" id="eb-fraz-h">{e.title}</h1>
              <p className="eb-lede">{e.lead}</p>
            </div>
            <ul className="eb-pgrid">
              {e.problems.map((name, i) => (
                <li key={name} className="eb-pcard">
                  <Image className="eb-pcard__img" src={PROBLEM_ART[i].img} alt="" width={600} height={600} sizes="(max-width: 900px) 50vw, 220px" priority={i < 3} />
                  <div className="eb-pcard__cap">
                    <b>{name}</b>
                    <span className="eb-tools" aria-hidden="true">
                      {PROBLEM_ART[i].tools.map((tool, j) => (
                        <i key={`${tool}-${j}`} className={`eb-ico eb-ico--${tool}`} />
                      ))}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <form className="eb-formcol" noValidate onSubmit={onSubmit}>
            <section className="eb-panel" id="guide" ref={panelRef}>
              {!done ? (
                <div className="eb-card">
                  <fieldset className="eb-shelf" data-invalid={errors.roles ? "" : undefined}>
                    <legend className="eb-shelf__lg">
                      <b>{e.pickTitle}</b>
                      <span>{e.pick}</span>
                    </legend>
                    {errors.roles && (
                      <p className="eb-shelf__err" role="alert">{e.needOne}</p>
                    )}
                    <div className="eb-books">
                      {GUIDE_ORDER.map((id) => {
                        const g = guideById(id);
                        return (
                          <label key={id} className="eb-bk">
                            <input
                              id={`eb_role_${id}`}
                              className="eb-vh"
                              type="checkbox"
                              name="role"
                              value={id}
                              checked={picked.includes(id)}
                              onChange={() => toggle(id)}
                            />
                            <Face id={id} />
                            <span className="eb-bk__cap">
                              <span className="eb-bk__dot" aria-hidden="true" />
                              <span className="eb-bk__txt">
                                <span className="eb-bk__role">{g.role}</span>
                                <span className="eb-vh">
                                  : {g.title} {g.script}
                                </span>
                                <span className="eb-bk__hook">{g.line}</span>
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {picked.length === 0 && (
                    <div className="eb-empty">
                      <p className="eb-emp">{e.freeNone}</p>
                    </div>
                  )}
                  {single && (
                    <div className="eb-gh">
                      <div className="eb-gh__top">
                        <div>
                          <p className="eb-kick">
                            {e.yourGuide} · {single.forWho}
                          </p>
                          <h2 className="eb-gh__t"><GuideTitle g={single} /></h2>
                          <p className="eb-gh__hook">{single.line}</p>
                        </div>
                      </div>
                      <div className="eb-inside">
                        <p className="eb-inside__k">{e.insideLabel}</p>
                        <ol className="eb-toc">
                          {single.inside.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}

                  <div className="eb-hdsep" />
                  <div className="eb-form">
                    <div className="eb-row">
                      <div className="eb-field">
                        <label className="eb-label" htmlFor="eb_first">{e.first}</label>
                        <input id="eb_first" className="eb-input" name="firstName" type="text" autoComplete="given-name" maxLength={60} value={first} onChange={(ev) => setFirst(ev.target.value)} {...fieldProps(errors.first)} aria-describedby={errors.first ? "eb_first_err" : undefined} />
                        {errors.first && <p className="eb-fielderr" id="eb_first_err">{e.errFirst}</p>}
                      </div>
                      <div className="eb-field">
                        <label className="eb-label" htmlFor="eb_last">{e.last}</label>
                        <input id="eb_last" className="eb-input" name="lastName" type="text" autoComplete="family-name" maxLength={60} value={last} onChange={(ev) => setLast(ev.target.value)} {...fieldProps(errors.last)} aria-describedby={errors.last ? "eb_last_err" : undefined} />
                        {errors.last && <p className="eb-fielderr" id="eb_last_err">{e.errLast}</p>}
                      </div>
                    </div>
                    <div className="eb-row eb-row--ep">
                      <div className="eb-field">
                        <label className="eb-label" htmlFor="eb_email">{e.email}</label>
                        <input id="eb_email" ref={emailRef} className="eb-input" name="email" type="email" autoComplete="email" maxLength={200} value={email} onChange={(ev) => setEmail(ev.target.value)} {...fieldProps(errors.email)} aria-describedby={errors.email ? "eb_email_err" : "eb_email_help"} />
                        {errors.email && <p className="eb-fielderr" id="eb_email_err">{e.errEmail}</p>}
                        <p className="eb-help" id="eb_email_help">{many ? e.helpMany : e.helpOne}</p>
                      </div>
                      <div className="eb-field">
                        <label className="eb-label" htmlFor="eb_phone">{e.phone}</label>
                        <input id="eb_phone" className="eb-input" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} onChange={(ev) => setPhone(ev.target.value)} {...fieldProps(errors.phone)} aria-describedby={errors.phone ? "eb_phone_err" : undefined} />
                        {errors.phone && <p className="eb-fielderr" id="eb_phone_err">{e.errPhone}</p>}
                      </div>
                    </div>
                    <div className="eb-sms">
                      <label className="eb-cb">
                        <input type="checkbox" name="smsConsent" checked={sms} onChange={(ev) => setSms(ev.target.checked)} />
                        <span>{e.sms}</span>
                      </label>
                    </div>
                    {anyError && (
                      <p className="eb-err" role="alert">{e.formError}</p>
                    )}
                    <div>
                      <button type="submit" className="eb-pbtn eb-btn">{many ? e.sendMany : e.sendOne}</button>
                      <p className="eb-fine">
                        {e.fine} <Link href="/aviso-de-privacidad">{e.privacy}</Link>
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="eb-card eb-done" aria-live="polite">
                  <h2 tabIndex={-1} ref={doneRef}>{e.doneTitle.replace("{first}", lead.first)}</h2>
                  <p>
                    {(lead.picked.length > 1 ? e.doneMany : e.doneOne).split("{email}")[0]}
                    <b>{lead.email}</b>
                    {(lead.picked.length > 1 ? e.doneMany : e.doneOne).split("{email}")[1]}
                  </p>
                  <p className="eb-muted">{e.doneNote}</p>
                  {lead.picked.map((id) => {
                    const g = guideById(id);
                    return (
                      <div key={id} className="eb-dbook">
                        <Face id={id} size="sm" />
                        <span>
                          <span className="eb-kick">{e.yourGuide}</span>
                          <span className="eb-dbook__t"><GuideTitle g={g} /></span>
                        </span>
                      </div>
                    );
                  })}
                  <p className="eb-muted">{e.doneMuted}</p>
                  <div className="eb-acct">
                    {lenderPicked ? (
                      <>
                        <h3>{e.acctLenderTitle}</h3>
                        <p>{e.acctLenderBody}</p>
                        <Link href="/signup?role=lender" className="eb-pbtn">{e.acctLenderGo}</Link>
                      </>
                    ) : (
                      <>
                        <h3>{e.acctOtherTitle}</h3>
                        <p>{e.acctOtherBody}</p>
                        <Link href="/signup" className="eb-pbtn">{e.acctOtherGo}</Link>
                      </>
                    )}
                  </div>
                  <button type="button" className="eb-back" onClick={goBack}>{e.back}</button>
                </div>
              )}
            </section>
          </form>
        </div>
      </main>

      <section className="eb-qband" aria-label={e.bylineName}>
        <div className="eb-wrap">
          <blockquote className="eb-quote">
            <p>{e.quote}</p>
            <cite>{e.quoteCite}</cite>
          </blockquote>
        </div>
      </section>

      <section className="eb-solve" aria-labelledby="eb-solve-h">
        <div className="eb-wrap">
          <p className="eb-kick">{e.solveKick}</p>
          <h2 className="eb-h2" id="eb-solve-h">{e.solveTitle}</h2>
          <p className="eb-lede">{e.solveLede}</p>
          <div className="eb-solve__grid">
            <Image className="eb-sit" src="/ebook/lendy-sitting.webp" alt={e.solveAlt} width={647} height={860} sizes="(max-width: 900px) 200px, 340px" />
            <ol className="eb-steps">
              {e.steps.map((s, i) => (
                <li key={s.title} className="eb-step">
                  <span className={`eb-step__ico eb-st--${STEP_ICONS[i]}`} aria-hidden="true" />
                  <div>
                    <p className="eb-step__n">{String(i + 1).padStart(2, "0")}</p>
                    <h3>{s.title}</h3>
                    <ul>
                      {s.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="eb-check" aria-labelledby="eb-check-h">
        <div className="eb-wrap eb-check__in">
          <div className="eb-check__top">
            <div>
              <p className="eb-kick">{e.checkKick}</p>
              <h2 className="eb-h2" id="eb-check-h">{e.checkTitle}</h2>
              <p className="eb-lede">{e.checkLede}</p>
              <p className="eb-check__from">
                {e.checkFrom} <i>{e.checkFromTitle}</i>.
              </p>
            </div>
            <Image className="eb-check__lendy" src="/lendy/lendy-pointing.webp" alt={e.checkAlt} width={347} height={363} sizes="150px" />
          </div>
          <div className="eb-cgs">
            {e.checkGroups.map((grp, gi) => (
              <section key={grp.id} className={`eb-cg eb-cg--${grp.id}`} aria-labelledby={`eb-cg-${grp.id}`}>
                <header className="eb-cg__hd">
                  <span className="eb-cg__n" aria-hidden="true">{gi + 1}</span>
                  <h3 id={`eb-cg-${grp.id}`}>
                    <span className="eb-cg__k">{grp.k}</span> <span className="eb-cg__s">{grp.s}</span>
                  </h3>
                </header>
                <ul className="eb-cl">
                  {grp.docs.map((d) => (
                    <li key={d.doc}>
                      <span className="eb-box" aria-hidden="true" />
                      <span className="eb-doc">{d.doc}</span>
                      <span className="eb-roles"><Roles text={d.roles} /></span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="eb-more" aria-label={e.insideTitle}>
        <div className="eb-more__in">
          <article className="eb-note">
            <p className="eb-kick">{e.noteKick}</p>
            <div className="eb-note__body">
              {e.noteBody.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="eb-sig">
              <b>{e.noteName}</b>
              <span>{e.noteRole}</span>
            </div>
          </article>
          <div className="eb-ins">
            <p className="eb-kick">{e.insideKick}</p>
            <h2>{e.insideTitle}</h2>
            <ul>
              {GUIDE_ORDER.map((id) => {
                const g = guideById(id);
                return (
                  <li key={id} className="eb-irow">
                    <Face id={id} size="xs" />
                    <div>
                      <p className="eb-kick">{g.forWho}</p>
                      <h3><GuideTitle g={g} /></h3>
                      <p className="eb-irow__toc">{g.inside.join(" · ")}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <footer className="eb-ft">
        <p>{e.legal}</p>
        <p>{e.disclaimer}</p>
        <p>
          PayMyLoan, LLC · paymyloan.ai · <Link href="/aviso-de-privacidad">{e.privacy}</Link>
        </p>
      </footer>
    </div>
  );
}

export default function EbookPage() {
  return (
    <SiteShell isMinimal>
      <EbookBody />
    </SiteShell>
  );
}
