import { defineParameterType } from "playwright-bdd";

import { findPersona, personas } from "../support/personas/personas";
import {
  FIND_LIMIT_COLUMNS,
  type LimitedParty,
  type LimitPeriod,
  type RuneState
} from "../support/seeding/seeding";
import { findUploadFile, uploadFiles } from "../support/uploadFiles";
import { findUploadSender, uploadSenders } from "../support/uploadSenders";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

defineParameterType({
  name: "persona",
  regexp: new RegExp(personas.map(({ name }) => escapeRegExp(name)).join("|")),
  transformer: findPersona
});

defineParameterType({
  name: "runeState",
  regexp: /published|a draft/,
  transformer: (text): RuneState => (text === "published" ? "published" : "draft")
});

const isLimitedParty = (text: string): text is LimitedParty => text in FIND_LIMIT_COLUMNS;

defineParameterType({
  name: "limitedParty",
  regexp: new RegExp(Object.keys(FIND_LIMIT_COLUMNS).map(escapeRegExp).join("|")),
  transformer: (text): LimitedParty => {
    if (!isLimitedParty(text)) throw new Error(`Unknown limited party "${text}"`);

    return text;
  }
});

defineParameterType({
  name: "limitPeriod",
  regexp: /hour|day/,
  transformer: (text): LimitPeriod => (text === "hour" ? "hour" : "day")
});

defineParameterType({
  name: "uploadFile",
  regexp: new RegExp(Object.keys(uploadFiles).map(escapeRegExp).join("|")),
  transformer: findUploadFile
});

defineParameterType({
  name: "uploadSender",
  regexp: new RegExp(Object.keys(uploadSenders).map(escapeRegExp).join("|")),
  transformer: findUploadSender
});
