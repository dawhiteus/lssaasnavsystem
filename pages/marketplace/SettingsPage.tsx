// Settings in sections, each saved on its own. Company billing explained, not hidden.
import React, { useState } from 'react';
import { Building2, CreditCard, KeyRound, ShieldCheck } from 'lucide-react';
import { PageHead } from '../../marketplace/parts';
import { Avatar, Dialog, useToast } from '../../marketplace/ui';
import { COMPANY, MEMBER, money } from '../../marketplace/data';

const SECTIONS = [
  ['profile', 'Profile'], ['security', 'Sign-in and security'], ['notifications', 'Notifications'], ['privacy', 'Privacy'], ['payment', 'Payment'],
] as const;

export default function SettingsPage() {
  const toast = useToast();
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [mfaOpen, setMfaOpen] = useState(false);
  const touch = (k: string) => setDirty(d => ({ ...d, [k]: true }));
  const save = (k: string, msg: string) => { setDirty(d => ({ ...d, [k]: false })); toast({ tone: 'success', text: msg }); };
  const Save = ({ k, msg }: { k: string; msg: string }) => (
    <div className="mk-setfoot"><button type="button" className="ls-btn ls-btn--primary" disabled={!dirty[k]} onClick={() => save(k, msg)}>Save</button></div>
  );

  return (
    <div className="mk-page">
      <PageHead title="Settings" sub={`${MEMBER.email}`} />
      <div className="mk-settings">
        <nav className="ls-sidenav mk-setnav" aria-label="Settings sections">
          {SECTIONS.map(([id, label]) => <a key={id} href={`#set-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{label}</a>)}
        </nav>
        <div className="mk-setbody">
          <section id="set-profile" className="mk-panel">
            <h2 className="mk-h2">Profile</h2>
            <div className="mk-setprofile">
              <Avatar initials={MEMBER.initials} size={64} />
              <div className="mk-setprofile__btns">
                <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => toast({ tone: 'info', text: 'Choose a photo', small: 'Not available in the prototype' })}>Change photo</button>
                <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm">Remove</button>
              </div>
            </div>
            <div className="ls-form-grid" onChange={() => touch('profile')}>
              <div className="ls-field"><label htmlFor="s-first">First name</label><input id="s-first" className="ls-input" defaultValue={MEMBER.first} /></div>
              <div className="ls-field"><label htmlFor="s-last">Last name</label><input id="s-last" className="ls-input" defaultValue={MEMBER.last} /></div>
              <div className="ls-field"><label htmlFor="s-title">Job title</label><input id="s-title" className="ls-input" defaultValue="Product designer" /></div>
              <div className="ls-field"><label htmlFor="s-team">Team</label><input id="s-team" className="ls-input" defaultValue={MEMBER.team} /></div>
              <div className="ls-field"><label htmlFor="s-phone">Mobile</label><input id="s-phone" className="ls-input" defaultValue="+1 415 555 0142" /><span className="ls-hint">For text reminders on the day</span></div>
              <div className="ls-field"><label htmlFor="s-office">Home office</label><select id="s-office" className="ls-select" defaultValue="hq"><option value="hq">{MEMBER.office}</option><option>Northwind Labs, Oakland</option><option>No office</option></select><span className="ls-hint">Used for “Nearest the office”</span></div>
            </div>
            <Save k="profile" msg="Profile saved" />
          </section>

          <section id="set-security" className="mk-panel">
            <h2 className="mk-h2">Sign-in and security</h2>
            <ul className="mk-setlist">
              <li><KeyRound aria-hidden="true" /><div><p className="ls-label">Single sign-on</p><p className="ls-meta">You sign in with your Northwind Labs account.</p></div><span className="ls-badge ls-badge--success ls-badge--dot">On</span></li>
              <li><ShieldCheck aria-hidden="true" /><div><p className="ls-label">Two-step verification</p><p className="ls-meta">An authenticator app or a text code when you sign in.</p></div><button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => setMfaOpen(true)}>Set up</button></li>
              <li><KeyRound aria-hidden="true" /><div><p className="ls-label">Passkeys</p><p className="ls-meta">Sign in with your fingerprint, face or device PIN.</p></div><button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => toast({ tone: 'info', text: 'Your device would ask to create a passkey' })}>Add a passkey</button></li>
            </ul>
          </section>

          <section id="set-notifications" className="mk-panel" onChange={() => touch('notif')}>
            <h2 className="mk-h2">Notifications</h2>
            <div className="mk-checks" style={{ marginTop: 16 }}>
              {[
                ['Booking confirmations and changes', 'Email and app', true],
                ['Reminder on the day', 'Text, with directions and WiFi', true],
                ['When colleagues book near you', 'Weekly email', false],
                ['Space recommendations', 'Monthly email', false],
                ['News and offers', 'Occasional email', false],
              ].map(([l, h, on]) => (
                <label key={String(l)} className="mk-switch"><input type="checkbox" className="ls-toggle" defaultChecked={Boolean(on)} /><span>{l}<small>{h}</small></span></label>
              ))}
            </div>
            <Save k="notif" msg="Notification settings saved" />
          </section>

          <section id="set-privacy" className="mk-panel" onChange={() => touch('privacy')}>
            <h2 className="mk-h2">Privacy</h2>
            <div className="mk-checks" style={{ marginTop: 16 }}>
              <label className="mk-switch"><input type="checkbox" className="ls-toggle" defaultChecked /><span>Show me on Team<small>Colleagues see where you work on days you share a booking</small></span></label>
              <label className="mk-switch"><input type="checkbox" className="ls-toggle" /><span>Share new bookings by default<small>Off: you choose each time you book</small></span></label>
            </div>
            <Save k="privacy" msg="Privacy settings saved" />
          </section>

          <section id="set-payment" className="mk-panel">
            <h2 className="mk-h2">Payment</h2>
            <ul className="mk-setlist">
              <li><Building2 aria-hidden="true" /><div><p className="ls-label">{COMPANY.name} pays for your bookings</p><p className="ls-meta">Budget {money(COMPANY.budget)} a month. Over that, bookings go to {COMPANY.approver} for approval.</p></div><span className="ls-badge ls-badge--info">Company billing</span></li>
              <li><CreditCard aria-hidden="true" /><div><p className="ls-label">Personal card</p><p className="ls-meta">Only for bookings outside work. None on file.</p></div><button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => toast({ tone: 'info', text: 'Adding a card opens the payment provider', small: 'Not available in the prototype' })}>Add a card</button></li>
            </ul>
          </section>
        </div>
      </div>

      <Dialog open={mfaOpen} onClose={() => setMfaOpen(false)} title="Set up two-step verification"
        foot={<>
          <button type="button" className="ls-btn ls-btn--secondary" onClick={() => setMfaOpen(false)}>Cancel</button>
          <button type="button" className="ls-btn ls-btn--primary" onClick={() => { setMfaOpen(false); toast({ tone: 'success', text: 'Two-step verification is on' }); }}>Continue</button>
        </>}>
        <fieldset className="mk-radios">
          <legend className="ls-label">How should we check it is you?</legend>
          <label className="ls-tile"><span className="ls-check"><input type="radio" name="mfa" defaultChecked data-autofocus /> <strong>Authenticator app</strong></span><span className="ls-meta">Recommended. Works without signal.</span></label>
          <label className="ls-tile"><span className="ls-check"><input type="radio" name="mfa" /> <strong>Text message</strong></span><span className="ls-meta">A code to +1 415 555 0142</span></label>
          <label className="ls-tile"><span className="ls-check"><input type="radio" name="mfa" /> <strong>Email</strong></span><span className="ls-meta">A code to your work email</span></label>
        </fieldset>
      </Dialog>
    </div>
  );
}
