import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { COMPANY_INFO } from '../data/products';

export function ContactPage() {
  const { submitContactForm, settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Spectacle Frame Sizing & Fit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setError('Please complete your name, email, phone number, and message.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsSending(true);
    const ok = await submitContactForm({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
    });
    setIsSending(false);
    if (!ok) {
      setError('Unable to send your message right now. Please try again.');
      return;
    }
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F4F8FF] border-b border-black/8 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#1D4ED8]">Infinity Eyewear Concierge</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] mt-1">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl">
            Have a question about Sand Peter spectacle frame measurements, bridge fit, or an
            existing order? Reach our optical specialists directly.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-black/8 bg-[#F4F8FF] p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-xl font-bold text-[#111111]">
                Infinity Eyewear Optical Desk
              </h2>

              <div className="space-y-4 text-sm text-[#3F3F46]">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-[#111111]">Address</div>
                    <div>{settings.address}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-[#111111]">Concierge Desk</div>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#2563EB]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-[#111111]">Email Support</div>
                    <a href={`mailto:${settings.email}`} className="hover:text-[#2563EB]">
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-[#111111]">Hours</div>
                    <div>{COMPANY_INFO.hours}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Contact Us Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-2xl border border-black/8 bg-[#F4F8FF] p-8 space-y-4">
                <CheckCircle2 className="h-9 w-9 text-[#2563EB]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold text-[#111111]">
                  Thank You for Contacting Infinity Eyewear
                </h2>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  Our optical concierge has received your inquiry and will respond via email or
                  phone within 4 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-black/8 bg-white p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-display text-xl font-bold text-[#111111]">
                  Send Us a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#111111] mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#111111] mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#111111] mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-[#111111] mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                    >
                      <option value="Spectacle Frame Sizing & Fit">Spectacle Frame Sizing & Fit</option>
                      <option value="Titanium & Acetate Frame Inquiry">Titanium & Acetate Frame Inquiry</option>
                      <option value="Order & UPI Payment Inquiry">Order & Payment Inquiry</option>
                      <option value="Optical Fitting Appointment">Optical Fitting Appointment</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us which Sand Peter spectacle frame or sizing question you need help with..."
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#DC2626]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer min-h-[46px]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isSending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
