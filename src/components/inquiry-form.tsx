"use client";

import { useState } from "react";
import { submitCustomInquiry, submitWholesale } from "@/server/actions";

export function InquiryForm({ locale, type }: { locale: "sr" | "en"; type: "wholesale" | "contact" | "custom" }) {
  const [status, setStatus] = useState("");
  const sr = locale === "sr";
  const action = type === "custom" ? submitCustomInquiry : submitWholesale;
  return (
    <form
      className="mt-8 grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await action(new FormData(event.currentTarget));
        setStatus(result.ok ? (sr ? "Upit je sačuvan." : "Enquiry saved.") : (sr ? "Proverite polja." : "Check the fields."));
      }}
    >
      <input type="hidden" name="type" value={type === "custom" ? "custom" : type} />
      {type !== "contact" ? (
        <label className="field">
          <span>{sr ? "Naziv firme" : "Company"}</span>
          <input name="organization" required={type === "wholesale"} />
        </label>
      ) : (
        <input type="hidden" name="organization" value="Kontakt" />
      )}
      <label className="field"><span>{sr ? "Ime i prezime" : "Full name"}</span><input name="name" required /></label>
      <label className="field"><span>Email</span><input name="email" type="email" required /></label>
      <label className="field"><span>{sr ? "Telefon" : "Phone"}</span><input name="phone" required={type === "custom"} /></label>
      {type !== "contact" ? (
        <>
          <label className="field"><span>{sr ? "Okvirna količina" : "Approximate quantity"}</span><input name="quantities" /></label>
          {type === "custom" ? <label className="field"><span>{sr ? "Željene veličine" : "Preferred sizes"}</span><input name="sizes" /></label> : null}
          {type === "wholesale" ? <label className="field"><span>{sr ? "Interesovanje" : "Interest"}</span><input name="interests" /></label> : null}
          <label className="field"><span>{sr ? "Logo ili dizajn" : "Logo or design"}</span><input name="file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" /></label>
        </>
      ) : null}
      <label className="field"><span>{sr ? "Opis zahteva" : "Request details"}</span><textarea name="message" required minLength={10} rows={5} /></label>
      <button className="btn w-fit" type="submit">{sr ? "Pošalji" : "Send"}</button>
      {status ? <p role="status">{status}</p> : null}
    </form>
  );
}
