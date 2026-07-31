import React, { useState } from "react";

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto mt-28 max-w-xl px-4 py-10">
      <h3 className="mb-4">Contact</h3>
      <p className="mb-6 text-gray-600">Have a question? Send us a message.</p>

      {sent ? (
        <p className="rounded border border-green-200 bg-green-50 p-4 text-green-700">
          Thanks! We will get back to you soon.
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <input className="w-full rounded border px-3 py-2" placeholder="Your name" required />
          <input className="w-full rounded border px-3 py-2" type="email" placeholder="Email" required />
          <textarea className="min-h-32 w-full rounded border px-3 py-2" placeholder="Message" required />
          <button type="submit" className="!w-full">
            Send
          </button>
        </form>
      )}
    </div>
  );
}

export default Contact;
