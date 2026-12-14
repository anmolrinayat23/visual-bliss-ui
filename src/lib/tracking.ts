// IQ Arena conversion events, sent to Google Tag Manager (GTM-NRQQQ2GW) through window.dataLayer.
// The marketing team connects each event name to a Meta Pixel / Google Analytics tag inside GTM,
// so tracking can be changed there without touching this code.
//
//   dataLayer event          when                                          suggested Meta event
//   iq_register_click        any "Register" button or banner clicked       custom event (buy button)
//   iq_add_to_cart           registration form opens                       AddToCart
//   iq_form_submit           form filled correctly and submitted           Lead
//   iq_begin_checkout        Razorpay payment window opens                 InitiateCheckout
//   iq_purchase              payment confirmed                             Purchase (value 159, INR)
//   iq_checkout_abandoned    payment window closed, or payment failed      custom event (abandoned cart)
//   iq_form_start            student fills the first field of the form     custom event (FormStart)
//   iq_form_field            student fills a field for the first time      custom event (FormFieldFilled)
//   iq_form_abandoned        student started the form, left without paying custom event (FormAbandoned)
// The form events only carry field names and counts, never what the student typed.
import { IQ_ARENA } from "@/lib/iqArena";

export const IQ_EVENTS = {
  registerClick: "iq_register_click",
  addToCart: "iq_add_to_cart",
  formSubmit: "iq_form_submit",
  beginCheckout: "iq_begin_checkout",
  purchase: "iq_purchase",
  checkoutAbandoned: "iq_checkout_abandoned",
  formStart: "iq_form_start",
  formField: "iq_form_field",
  formAbandoned: "iq_form_abandoned",
} as const;

type EventName = (typeof IQ_EVENTS)[keyof typeof IQ_EVENTS];

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const ITEM = {
  item_id: "iq-arena-2027",
  item_name: IQ_ARENA.eventName,
  item_category: "Event registration",
  quantity: 1,
};

/** Pushes one event to the GTM dataLayer. Never throws, so tracking can't break the page. */
export const track = (event: EventName, params: Record<string, unknown> = {}) => {
  try {
    const dl = (window.dataLayer = window.dataLayer || []);
    // GA4 recommends clearing the previous ecommerce object before pushing a new one.
    dl.push({ ecommerce: null });
    dl.push({
      event,
      content_name: IQ_ARENA.eventName,
      content_ids: [ITEM.item_id],
      content_type: "product",
      currency: "INR",
      ...params,
      ecommerce: {
        currency: "INR",
        value: typeof params.value === "number" ? params.value : undefined,
        transaction_id: params.transaction_id,
        items: [{ ...ITEM, price: typeof params.value === "number" ? params.value : undefined }],
      },
    });
  } catch {
    /* ignore */
  }
};

/** Form-progress events: plain dataLayer push, no ecommerce block. Never throws. */
export const trackForm = (event: EventName, params: Record<string, unknown> = {}) => {
  try {
    (window.dataLayer = window.dataLayer || []).push({ event, form_name: "IQ Arena registration", ...params });
  } catch {
    /* ignore */
  }
};

/** Fires the purchase event once per registration number, even if the success screen shows again. */
export const trackPurchaseOnce = (registrationNumber: string | undefined, value: number) => {
  if (!registrationNumber) return;
  const key = `iq_purchase_tracked_${registrationNumber}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    /* private mode: still send it */
  }
  track(IQ_EVENTS.purchase, { transaction_id: registrationNumber, value });
};
