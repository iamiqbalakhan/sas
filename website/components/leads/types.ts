export type LeadCaptureConfig = {
  whatsapp: {
    formEnabled: boolean;
    allowSkip: boolean;
    title: string;
    text: string;
    message: string;
  };
  popup: {
    enabled: boolean;
    delays: number[];
    title: string;
    text: string;
    buttonText: string;
    successText: string;
    askService: boolean;
    snoozeDays: number;
    hidePaths: string[];
    showOnMobile: boolean;
  };
};

export const DEFAULT_LEAD_CAPTURE: LeadCaptureConfig = {
  whatsapp: {
    formEnabled: true,
    allowSkip: false,
    title: "Chat with our care team",
    text: "Share your name and number so a nurse can call you back if the chat drops.",
    message: "Hi SAS Homecares, I am {name}. I would like help with {service}.",
  },
  popup: {
    enabled: true,
    delays: [10, 30, 50],
    title: "Need a doctor or nurse at home?",
    text: "Leave your number and our care team will call you back within minutes, 24/7.",
    buttonText: "Call me back",
    successText: "Thank you! Our care team will call you shortly.",
    askService: true,
    snoozeDays: 3,
    hidePaths: ["/book-appointment", "/contact"],
    showOnMobile: true,
  },
};

export type WhatsAppRequest = {
  /** Number from the clicked link (digits), or the site number. */
  number: string;
  /** Text already in the clicked link, if any. */
  presetText: string;
  service: string;
};

export const STORAGE = {
  done: "sas_lead_done",
  snooze: "sas_popup_snooze",
  start: "sas_visit_start",
  shown: "sas_popup_shown",
  utm: "sas_utm",
};
